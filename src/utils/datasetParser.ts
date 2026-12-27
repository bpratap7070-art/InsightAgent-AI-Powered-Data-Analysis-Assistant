import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import type { DatasetFileType, DatasetRow, DatasetSummary } from '@/types'
import { normalizeCellValue, profileDatasetRows } from '@/utils/datasetProfiler'
import { formatFileSize, getFileExtension } from '@/utils/formatters'

export interface ParsedFileResult {
  dataset: DatasetSummary
  parseDurationMs: number
}

/** Deduplicate and sanitize column headers from raw parsed records. */
function buildCleanHeaders(rawKeys: string[]): { raw: string; clean: string }[] {
  const used = new Set<string>()
  return rawKeys.map((raw, idx) => {
    let base = raw.trim() || `Column_${idx + 1}`
    if (base.startsWith('__parsed_extra')) {
      base = `Extra_${idx + 1}`
    }
    let unique = base
    let counter = 2
    while (used.has(unique)) {
      unique = `${base}_${counter}`
      counter += 1
    }
    used.add(unique)
    return { raw, clean: unique }
  })
}

function normalizeRecords(
  rawRecords: Record<string, unknown>[],
  headerPairs: { raw: string; clean: string }[],
): DatasetRow[] {
  return rawRecords
    .map((record) => {
      const normalized: DatasetRow = {}
      let hasAnyValue = false
      for (const { raw, clean } of headerPairs) {
        const val = normalizeCellValue(record[raw])
        if (val !== '') hasAnyValue = true
        normalized[clean] = val
      }
      return hasAnyValue ? normalized : null
    })
    .filter((row): row is DatasetRow => row !== null)
}

async function parseCsvFile(file: File): Promise<{ headers: string[]; rows: DatasetRow[] }> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      complete: (results) => {
        if (results.errors.length > 0 && results.data.length === 0) {
          reject(new Error(results.errors[0].message || 'Failed to parse CSV file.'))
          return
        }

        const fields = results.meta.fields ?? Object.keys(results.data[0] ?? {})
        if (fields.length === 0) {
          reject(new Error('No column headers were found in the uploaded CSV file.'))
          return
        }

        const headerPairs = buildCleanHeaders(fields)
        const rows = normalizeRecords(results.data, headerPairs)
        if (rows.length === 0) {
          reject(new Error('The uploaded CSV file contains headers but no data rows.'))
          return
        }

        resolve({
          headers: headerPairs.map((p) => p.clean),
          rows,
        })
      },
      error: (err) => {
        reject(new Error(err.message || 'Unable to read the CSV file.'))
      },
    })
  })
}

async function parseExcelFile(file: File): Promise<{ headers: string[]; rows: DatasetRow[] }> {
  const buffer = await file.arrayBuffer()
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true })

  if (workbook.SheetNames.length === 0) {
    throw new Error('The uploaded Excel workbook contains no sheets.')
  }

  const firstSheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[firstSheetName]
  const rawRecords = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
    defval: '',
  })

  if (rawRecords.length === 0) {
    throw new Error(`Sheet "${firstSheetName}" contains no data rows.`)
  }

  const rawKeys = Object.keys(rawRecords[0])
  if (rawKeys.length === 0) {
    throw new Error('No column headers were found in the uploaded Excel sheet.')
  }

  const headerPairs = buildCleanHeaders(rawKeys)
  const rows = normalizeRecords(rawRecords, headerPairs)
  if (rows.length === 0) {
    throw new Error('The uploaded Excel sheet has no non-empty data rows.')
  }

  return {
    headers: headerPairs.map((p) => p.clean),
    rows,
  }
}

/**
 * Read and parse an uploaded CSV, XLS, or XLSX file entirely in the browser,
 * computing real schema metadata, row counts, missing values, and duplicates.
 */
export async function parseDatasetFile(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<ParsedFileResult> {
  const startTime = performance.now()
  onProgress?.(20)

  const ext = getFileExtension(file.name)
  const fileType: DatasetFileType =
    ext === 'XLSX' ? 'XLSX' : ext === 'XLS' ? 'XLS' : 'CSV'

  onProgress?.(45)
  const parsed =
    fileType === 'CSV' ? await parseCsvFile(file) : await parseExcelFile(file)

  onProgress?.(75)
  const profile = profileDatasetRows(parsed.rows, parsed.headers)
  const durationMs = Math.max(1, Math.round(performance.now() - startTime))

  onProgress?.(100)

  const dataset: DatasetSummary = {
    id: `uploaded-${Date.now()}`,
    name: file.name,
    fileType,
    rows: parsed.rows.length,
    columns: parsed.headers.length,
    lastModified: new Date(file.lastModified || Date.now()).toISOString().slice(0, 10),
    status: 'Ready',
    description: `${file.name} (${parsed.rows.length.toLocaleString()} rows, ${parsed.headers.length} columns parsed in browser).`,
    fileSizeLabel: formatFileSize(file.size),
    missingValuesTotal: profile.missingValuesTotal,
    duplicateRows: profile.duplicateRows,
    isSample: false,
    columnMeta: profile.columnMeta,
    previewRows: parsed.rows,
    data: parsed.rows,
  }

  return {
    dataset,
    parseDurationMs: durationMs,
  }
}

import type { DatasetColumnMeta, DatasetRow } from '@/types'

const CURRENCY_NAME_HINTS = [
  'revenue',
  'price',
  'salary',
  'cost',
  'amount',
  'spend',
  'income',
  'budget',
  'fee',
  'profit',
  'wage',
  'pay',
  'total_sales',
  'sales',
  'basket',
]

const DATE_NAME_HINTS = ['date', 'time', 'timestamp', 'created', 'updated', 'dob', 'month', 'day']

/** Parse numeric/currency-formatted cells cleanly without mangling IDs or dates. */
export function normalizeCellValue(raw: unknown): string | number {
  if (raw === null || raw === undefined) return ''
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return raw.toISOString().slice(0, 10)
  }
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : ''
  }
  if (typeof raw === 'boolean') {
    return raw ? 'true' : 'false'
  }

  const trimmed = String(raw).trim()
  if (trimmed === '') return ''

  // Check currency or numeric formats like "$1,250.50", "1,250", "-42.5"
  const currencyOrNumCandidate = trimmed.replace(/^[$€£₹]\s*/, '').replace(/,/g, '')
  if (/^-?\d+(\.\d+)?$/.test(currencyOrNumCandidate)) {
    const parsed = Number(currencyOrNumCandidate)
    if (Number.isFinite(parsed)) {
      return parsed
    }
  }

  return trimmed
}

/** Determine whether a string looks like a calendar date (and not a plain number). */
function isDateLikeString(value: string): boolean {
  if (/^\d+$/.test(value)) return false
  if (!/[-/]/.test(value) && !/[a-zA-Z]{3}/.test(value)) return false
  const ms = Date.parse(value)
  return !Number.isNaN(ms)
}

/** Infer column schema type from column name and observed non-empty cell values. */
export function inferColumnType(
  columnName: string,
  values: (string | number)[],
): DatasetColumnMeta['dataType'] {
  const nonEmpty = values.filter((v) => v !== '')
  const lowerName = columnName.toLowerCase()

  if (nonEmpty.length === 0) {
    if (DATE_NAME_HINTS.some((hint) => lowerName.includes(hint))) return 'date'
    return 'string'
  }

  const allNumeric = nonEmpty.every((v) => typeof v === 'number' && Number.isFinite(v))
  if (allNumeric) {
    const nums = nonEmpty as number[]
    if (CURRENCY_NAME_HINTS.some((hint) => lowerName.includes(hint))) {
      return 'currency'
    }
    const allIntegers = nums.every((n) => Number.isInteger(n))
    return allIntegers ? 'integer' : 'number'
  }

  const stringVals = nonEmpty.map((v) => String(v))
  const dateMatches = stringVals.filter(isDateLikeString).length
  if (
    dateMatches / stringVals.length >= 0.8 ||
    (DATE_NAME_HINTS.some((hint) => lowerName.includes(hint)) && dateMatches > 0)
  ) {
    return 'date'
  }

  return 'string'
}

export interface ProfiledDatasetResult {
  columnMeta: DatasetColumnMeta[]
  missingValuesTotal: number
  duplicateRows: number
}

/** Compute exact column metadata, missing counts, and duplicate rows for parsed rows. */
export function profileDatasetRows(
  rows: DatasetRow[],
  headers: string[],
): ProfiledDatasetResult {
  let missingValuesTotal = 0

  const columnMeta: DatasetColumnMeta[] = headers.map((header) => {
    const colValues = rows.map((row) => row[header] ?? '')
    const missingValues = colValues.filter((v) => v === '').length
    missingValuesTotal += missingValues

    const nonEmpty = colValues.filter((v) => v !== '')
    const uniqueValues = new Set(nonEmpty.map((v) => String(v))).size
    const dataType = inferColumnType(header, colValues)

    return {
      name: header,
      dataType,
      missingValues,
      uniqueValues,
    }
  })

  const seen = new Set<string>()
  let duplicateRows = 0
  for (const row of rows) {
    const signature = JSON.stringify(headers.map((h) => row[h] ?? ''))
    if (seen.has(signature)) {
      duplicateRows += 1
    } else {
      seen.add(signature)
    }
  }

  return {
    columnMeta,
    missingValuesTotal,
    duplicateRows,
  }
}

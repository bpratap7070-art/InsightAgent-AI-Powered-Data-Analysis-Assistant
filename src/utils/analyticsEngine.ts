import type {
  AnalysisTraceRun,
  DatasetColumnMeta,
  DatasetRow,
  DatasetSummary,
  GeneratedInsight,
} from '@/types'
import { formatCurrency, formatNumber } from '@/utils/formatters'

export interface DetectedDatasetSchema {
  numericColumns: DatasetColumnMeta[]
  categoricalColumns: DatasetColumnMeta[]
  dateColumns: DatasetColumnMeta[]
  primaryMetric: DatasetColumnMeta | null
  primaryDimension: DatasetColumnMeta | null
  secondaryDimension: DatasetColumnMeta | null
  entityLabelColumn: DatasetColumnMeta | null
}

const PREFERRED_METRIC_TOKENS = [
  'revenue',
  'salary',
  'total_sales',
  'sales',
  'lifetime_spend',
  'spend',
  'amount',
  'profit',
  'final_score',
  'score',
  'price',
  'avg_basket',
  'quantity',
]

/** Retrieve the full array of parsed rows for a dataset. */
export function getDatasetRows(dataset: DatasetSummary): DatasetRow[] {
  return dataset.data ?? dataset.previewRows
}

/** Check if a column name looks like a row identifier rather than an analytical metric. */
function isIdentifierColumn(name: string): boolean {
  const lower = name.toLowerCase()
  return (
    lower === 'id' ||
    lower.endsWith('_id') ||
    lower.endsWith('id') && lower.length <= 12 && !lower.includes('paid')
  )
}

/** Detect numeric metrics, categorical dimensions, date fields, and entity labels from actual schema. */
export function detectAnalyticsSchema(dataset: DatasetSummary): DetectedDatasetSchema {
  const rows = getDatasetRows(dataset)
  const allNumeric = dataset.columnMeta.filter(
    (c) => c.dataType === 'currency' || c.dataType === 'integer' || c.dataType === 'number',
  )
  const nonIdNumeric = allNumeric.filter((c) => !isIdentifierColumn(c.name))
  const numericColumns = nonIdNumeric.length > 0 ? nonIdNumeric : allNumeric

  const dateColumns = dataset.columnMeta.filter((c) => c.dataType === 'date')

  const maxCategoryCardinality = Math.max(25, Math.floor(rows.length * 0.75))
  const categoricalColumns = dataset.columnMeta.filter((c) => {
    if (c.dataType !== 'string') return false
    if (isIdentifierColumn(c.name)) return false
    return c.uniqueValues >= 1 && c.uniqueValues <= maxCategoryCardinality
  })

  // Pick primary metric by domain priority, then first currency/number column
  let primaryMetric: DatasetColumnMeta | null = null
  for (const token of PREFERRED_METRIC_TOKENS) {
    const found = numericColumns.find((c) => c.name.toLowerCase().includes(token))
    if (found) {
      primaryMetric = found
      break
    }
  }
  if (!primaryMetric) {
    primaryMetric = numericColumns[0] ?? null
  }

  // Pick categorical dimensions sorted by reasonable chart cardinality (2..15)
  const chartFriendlyDims = [...categoricalColumns].sort((a, b) => {
    const aIdeal = a.uniqueValues >= 2 && a.uniqueValues <= 12 ? 0 : 1
    const bIdeal = b.uniqueValues >= 2 && b.uniqueValues <= 12 ? 0 : 1
    if (aIdeal !== bIdeal) return aIdeal - bIdeal
    return a.uniqueValues - b.uniqueValues
  })

  const primaryDimension = chartFriendlyDims[0] ?? null
  const secondaryDimension =
    chartFriendlyDims.find((c) => c.name !== primaryDimension?.name) ?? null

  const entityLabelColumn =
    dataset.columnMeta.find(
      (c) =>
        c.dataType === 'string' &&
        c.name !== primaryDimension?.name &&
        c.name !== secondaryDimension?.name,
    ) ??
    dataset.columnMeta.find((c) => c.dataType === 'string') ??
    dataset.columnMeta[0] ??
    null

  return {
    numericColumns,
    categoricalColumns,
    dateColumns,
    primaryMetric,
    primaryDimension,
    secondaryDimension,
    entityLabelColumn,
  }
}

/** Format a numeric metric value based on its column metadata type. */
export function formatMetricValue(
  value: number,
  colMeta?: DatasetColumnMeta | null,
): string {
  if (!Number.isFinite(value)) return '0'
  if (colMeta?.dataType === 'currency') {
    return formatCurrency(Math.round(value * 100) / 100)
  }
  if (Number.isInteger(value)) {
    return formatNumber(value)
  }
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
  }).format(value)
}

/** Determine whether a metric is naturally summed (revenue/sales) or averaged (score/salary/pct). */
export function shouldDefaultToAverage(colName: string): boolean {
  const lower = colName.toLowerCase()
  return (
    lower.includes('score') ||
    lower.includes('salary') ||
    lower.includes('pct') ||
    lower.includes('percent') ||
    lower.includes('rate') ||
    lower.includes('avg') ||
    lower.includes('age') ||
    lower.includes('hours') ||
    lower.includes('gpa')
  )
}

export interface GroupAggregateRow {
  group: string
  sum: number
  avg: number
  count: number
  min: number
  max: number
}

/** Group rows by a categorical column and compute SUM, AVG, COUNT, MIN, MAX for a numeric metric. */
export function aggregateByColumn(
  rows: DatasetRow[],
  groupCol: string,
  metricCol: string | null,
): GroupAggregateRow[] {
  const groups = new Map<string, number[]>()
  const counts = new Map<string, number>()

  for (const row of rows) {
    const rawKey = row[groupCol]
    const key = rawKey === '' || rawKey === undefined ? '(Missing)' : String(rawKey)
    counts.set(key, (counts.get(key) ?? 0) + 1)

    if (metricCol) {
      const val = row[metricCol]
      if (typeof val === 'number' && Number.isFinite(val)) {
        const list = groups.get(key) ?? []
        list.push(val)
        groups.set(key, list)
      }
    }
  }

  return Array.from(counts.entries()).map(([group, count]) => {
    const vals = groups.get(group) ?? []
    if (vals.length === 0) {
      return { group, sum: 0, avg: 0, count, min: 0, max: 0 }
    }
    const sum = vals.reduce((acc, v) => acc + v, 0)
    return {
      group,
      sum,
      avg: sum / vals.length,
      count,
      min: Math.min(...vals),
      max: Math.max(...vals),
    }
  })
}

export interface DynamicChartsResult {
  summary: {
    primaryTotalOrAvgLabel: string
    primaryTotalOrAvgValue: string
    recordCount: number
    averageLabel: string
    averageValue: string
    topGroupTitle: string
    topGroupValue: string
  }
  trendChart: {
    title: string
    description: string
    isTimeSeries: boolean
    data: { label: string; value: number }[]
  }
  primaryGroupChart: {
    title: string
    description: string
    data: { label: string; value: number }[]
  }
  secondaryShareChart: {
    title: string
    description: string
    data: { name: string; value: number }[]
  }
  topEntitiesChart: {
    title: string
    description: string
    data: { label: string; value: number }[]
  }
}

/** Build all chart series and KPI cards from the active dataset's filtered rows. */
export function computeChartsData(
  dataset: DatasetSummary,
  filteredRows: DatasetRow[],
  metricColMeta: DatasetColumnMeta | null,
  primaryDimCol: string | null,
  secondaryDimCol: string | null,
  dateCol: string | null,
  entityCol: string | null,
): DynamicChartsResult {
  const metricName = metricColMeta?.name ?? null
  const useAverageForGroups = metricName ? shouldDefaultToAverage(metricName) : false

  const numericValues = metricName
    ? filteredRows
        .map((r) => r[metricName])
        .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    : []

  const totalMetric = numericValues.reduce((a, b) => a + b, 0)
  const avgMetric = numericValues.length > 0 ? totalMetric / numericValues.length : 0

  // Group by primary dimension
  const primaryGroups =
    primaryDimCol && filteredRows.length > 0
      ? aggregateByColumn(filteredRows, primaryDimCol, metricName).sort((a, b) =>
          useAverageForGroups ? b.avg - a.avg : b.sum - a.sum,
        )
      : []

  const topGroup = primaryGroups[0]

  // Secondary dimension share (or primary dimension count/sum if no secondary exists)
  const shareDim = secondaryDimCol ?? primaryDimCol
  const shareGroups =
    shareDim && filteredRows.length > 0
      ? aggregateByColumn(filteredRows, shareDim, metricName)
          .map((g) => ({
            name: g.group,
            value: metricName ? (useAverageForGroups ? Math.round(g.avg * 100) / 100 : g.sum) : g.count,
          }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 6)
      : []

  // Trend chart (chronological by month/date if dateCol exists, otherwise distribution across entities/rows)
  let trendData: { label: string; value: number }[] = []
  let isTimeSeries = false
  let trendTitle = 'Metric Distribution Across Records'
  let trendDesc = metricName
    ? `${metricName} values across top records`
    : 'Record distribution'

  if (dateCol && filteredRows.length > 0) {
    isTimeSeries = true
    const monthBuckets = new Map<string, number[]>()
    for (const row of filteredRows) {
      const rawDate = String(row[dateCol] ?? '')
      if (!rawDate) continue
      const parsed = new Date(rawDate)
      const bucketKey = Number.isNaN(parsed.getTime())
        ? rawDate.slice(0, 7)
        : parsed.toISOString().slice(0, 7)
      const val = metricName && typeof row[metricName] === 'number' ? (row[metricName] as number) : 1
      const arr = monthBuckets.get(bucketKey) ?? []
      arr.push(val)
      monthBuckets.set(bucketKey, arr)
    }

    trendData = Array.from(monthBuckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([ym, vals]) => {
        const sum = vals.reduce((s, v) => s + v, 0)
        const value = metricName
          ? useAverageForGroups
            ? Math.round((sum / vals.length) * 100) / 100
            : sum
          : vals.length
        return { label: ym, value }
      })

    trendTitle = metricName ? `${metricName} Trend Over Time` : 'Record Volume Over Time'
    trendDesc = `Aggregated by ${dateCol}`
  } else if (metricName && filteredRows.length > 0) {
    trendData = filteredRows.slice(0, 12).map((row, idx) => ({
      label: entityCol && row[entityCol] ? String(row[entityCol]) : `Row ${idx + 1}`,
      value: typeof row[metricName] === 'number' ? (row[metricName] as number) : 0,
    }))
    trendTitle = `${metricName} Across First ${trendData.length} Records`
    trendDesc = `Values from ${dataset.name}`
  }

  // Top 5 entities horizontal bar
  const entityTarget = entityCol ?? primaryDimCol
  const topEntitiesData =
    entityTarget && metricName && filteredRows.length > 0
      ? aggregateByColumn(filteredRows, entityTarget, metricName)
          .map((g) => ({
            label: g.group,
            value: useAverageForGroups ? Math.round(g.avg * 100) / 100 : g.sum,
          }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 5)
      : primaryGroups.slice(0, 5).map((g) => ({ label: g.group, value: g.count }))

  return {
    summary: {
      primaryTotalOrAvgLabel: metricName
        ? useAverageForGroups
          ? `Highest ${metricName}`
          : `Total ${metricName}`
        : 'Total Columns',
      primaryTotalOrAvgValue: metricName
        ? useAverageForGroups
          ? formatMetricValue(numericValues.length > 0 ? Math.max(...numericValues) : 0, metricColMeta)
          : formatMetricValue(totalMetric, metricColMeta)
        : String(dataset.columns),
      recordCount: filteredRows.length,
      averageLabel: metricName ? `Average ${metricName}` : 'Unique Values (Top Col)',
      averageValue: metricName
        ? formatMetricValue(avgMetric, metricColMeta)
        : String(dataset.columnMeta[0]?.uniqueValues ?? 0),
      topGroupTitle: primaryDimCol ? `Top ${primaryDimCol}` : 'Dataset Status',
      topGroupValue: topGroup ? topGroup.group : dataset.status,
    },
    trendChart: {
      title: trendTitle,
      description: trendDesc,
      isTimeSeries,
      data: trendData,
    },
    primaryGroupChart: {
      title: primaryDimCol
        ? metricName
          ? `${useAverageForGroups ? 'Average' : 'Total'} ${metricName} by ${primaryDimCol}`
          : `Count by ${primaryDimCol}`
        : 'Column Cardinality',
      description: primaryDimCol
        ? `Grouped across ${primaryDimCol} values`
        : 'Unique value counts per column',
      data: primaryDimCol
        ? primaryGroups.slice(0, 10).map((g) => ({
            label: g.group,
            value: metricName
              ? useAverageForGroups
                ? Math.round(g.avg * 100) / 100
                : g.sum
              : g.count,
          }))
        : dataset.columnMeta.slice(0, 8).map((c) => ({
            label: c.name,
            value: c.uniqueValues,
          })),
    },
    secondaryShareChart: {
      title: shareDim
        ? `${metricName ? (useAverageForGroups ? `Average ${metricName}` : metricName) : 'Records'} by ${shareDim}`
        : 'Data Completeness',
      description: shareDim ? `Distribution across ${shareDim}` : 'Valid vs missing cells',
      data:
        shareGroups.length > 0
          ? shareGroups
          : [
              {
                name: 'Complete Cells',
                value: Math.max(0, dataset.rows * dataset.columns - dataset.missingValuesTotal),
              },
              { name: 'Missing Cells', value: dataset.missingValuesTotal },
            ],
    },
    topEntitiesChart: {
      title: entityTarget && metricName
        ? `Top 5 ${entityTarget} by ${metricName}`
        : `Top Categories`,
      description: entityTarget
        ? `Highest-ranking ${entityTarget} entries`
        : 'Top grouped entries',
      data: topEntitiesData,
    },
  }
}

/** Generate real insights dynamically from the active dataset rows and schema. */
export function computeDynamicInsights(
  dataset: DatasetSummary,
  filteredRows: DatasetRow[],
  metricColMeta: DatasetColumnMeta | null,
  primaryDimCol: string | null,
  secondaryDimCol: string | null,
): GeneratedInsight[] {
  const insights: GeneratedInsight[] = []
  const metricName = metricColMeta?.name ?? null
  const useAvg = metricName ? shouldDefaultToAverage(metricName) : false

  if (filteredRows.length === 0) {
    return [
      {
        id: 'ins-empty',
        title: 'No Records Match Active Filters',
        description: `Zero rows in ${dataset.name} match the current filter combination. Reset filters to inspect full dataset insights.`,
        metricLabel: 'Matching Rows',
        metricValue: '0 rows',
        iconName: 'package',
      },
    ]
  }

  if (primaryDimCol && metricName) {
    const groups = aggregateByColumn(filteredRows, primaryDimCol, metricName).sort((a, b) =>
      useAvg ? b.avg - a.avg : b.sum - a.sum,
    )
    const top = groups[0]
    const totalSum = groups.reduce((s, g) => s + g.sum, 0)
    if (top) {
      const sharePct = totalSum > 0 ? ((top.sum / totalSum) * 100).toFixed(1) : '0.0'
      insights.push({
        id: 'ins-primary-dim',
        title: `${top.group} Leads ${primaryDimCol}`,
        description: useAvg
          ? `${top.group} achieves the highest average ${metricName} across ${top.count} records in ${dataset.name}.`
          : `${top.group} accounts for ${sharePct}% of total ${metricName} across ${top.count} matching records.`,
        metricLabel: useAvg ? `Avg ${metricName}` : `Total ${metricName}`,
        metricValue: formatMetricValue(useAvg ? top.avg : top.sum, metricColMeta),
        iconName: 'award',
      })
    }
  }

  if (secondaryDimCol && metricName) {
    const secGroups = aggregateByColumn(filteredRows, secondaryDimCol, metricName).sort((a, b) =>
      useAvg ? b.avg - a.avg : b.sum - a.sum,
    )
    const topSec = secGroups[0]
    if (topSec) {
      insights.push({
        id: 'ins-secondary-dim',
        title: `Top ${secondaryDimCol}: ${topSec.group}`,
        description: `Among ${secGroups.length} ${secondaryDimCol} segments, ${topSec.group} ranks highest for ${metricName}.`,
        metricLabel: `${topSec.count} records`,
        metricValue: formatMetricValue(useAvg ? topSec.avg : topSec.sum, metricColMeta),
        iconName: 'map-pin',
      })
    }
  }

  if (metricName) {
    const nums = filteredRows
      .map((r) => r[metricName])
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    if (nums.length > 0) {
      const min = Math.min(...nums)
      const max = Math.max(...nums)
      const avg = nums.reduce((a, b) => a + b, 0) / nums.length
      insights.push({
        id: 'ins-spread',
        title: `${metricName} Range & Average`,
        description: `Across ${nums.length} numeric values, ${metricName} spans from ${formatMetricValue(min, metricColMeta)} to ${formatMetricValue(max, metricColMeta)}.`,
        metricLabel: `Mean ${metricName}`,
        metricValue: formatMetricValue(avg, metricColMeta),
        iconName: 'trending-up',
      })
    }
  }

  insights.push({
    id: 'ins-quality',
    title: 'Dataset Completeness Profile',
    description: `${dataset.name} has ${dataset.missingValuesTotal} missing cell(s) and ${dataset.duplicateRows} duplicate row(s) across ${dataset.columns} columns.`,
    metricLabel: 'Rows Profiled',
    metricValue: `${formatNumber(dataset.rows)} rows`,
    iconName: 'package',
  })

  return insights
}

/** Build a real schema-profiling execution trace for any dataset. */
export function buildDatasetProfileTrace(
  dataset: DatasetSummary,
  durationMs = 4,
): AnalysisTraceRun {
  const nowStr = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const cols = dataset.columnMeta.map((c) => c.name)

  return {
    id: `trace-profile-${dataset.id}`,
    queryLabel: `Dataset Profiling & Schema Scan: ${dataset.name}`,
    datasetName: dataset.name,
    columnsAnalyzed: cols,
    operationsPerformed: [
      `Parsed ${dataset.fileType} structure in browser (${formatNumber(dataset.rows)} rows)`,
      `Inferred column types across ${dataset.columns} columns`,
      `Audited missing cells (${dataset.missingValuesTotal}) and duplicate rows (${dataset.duplicateRows})`,
    ],
    resultSummary: `Profiled ${formatNumber(dataset.rows)} rows and ${dataset.columns} columns in ${dataset.name} (${durationMs} ms).`,
    steps: [
      {
        id: 'step-1',
        order: 1,
        name: 'Dataset Loaded',
        description: 'File registered in browser application state.',
        status: 'Completed',
        duration: `${Math.max(1, Math.round(durationMs * 0.2))} ms`,
        timestamp: nowStr,
        detailNote: `${dataset.name} (${dataset.fileSizeLabel}) ready in workspace.`,
      },
      {
        id: 'step-2',
        order: 2,
        name: 'File Parsing & Validation',
        description: `Verified ${dataset.fileType} structure and extracted column headers.`,
        status: 'Completed',
        duration: `${Math.max(1, Math.round(durationMs * 0.3))} ms`,
        timestamp: nowStr,
        detailNote: `${dataset.columns} columns and ${formatNumber(dataset.rows)} rows extracted.`,
      },
      {
        id: 'step-3',
        order: 3,
        name: 'Data Quality Audit',
        description: 'Scanned every cell for empty values and exact duplicate records.',
        status: 'Completed',
        duration: `${Math.max(1, Math.round(durationMs * 0.25))} ms`,
        timestamp: nowStr,
        detailNote: `Found ${dataset.missingValuesTotal} missing cell(s) and ${dataset.duplicateRows} duplicate row(s).`,
      },
      {
        id: 'step-4',
        order: 4,
        name: 'Schema Detection',
        description: 'Classified columns into currency, integer, number, date, and string types.',
        status: 'Completed',
        duration: `${Math.max(1, Math.round(durationMs * 0.25))} ms`,
        timestamp: nowStr,
        detailNote: cols.slice(0, 5).join(', ') + (cols.length > 5 ? ` (+${cols.length - 5} more)` : ''),
      },
    ],
  }
}

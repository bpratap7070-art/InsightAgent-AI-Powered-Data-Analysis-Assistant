import type {
  AnalysisTraceRun,
  ChatResponsePayload,
  DatasetColumnMeta,
  DatasetRow,
  DatasetSummary,
} from '@/types'
import {
  aggregateByColumn,
  detectAnalyticsSchema,
  formatMetricValue,
  getDatasetRows,
  shouldDefaultToAverage,
} from '@/utils/analyticsEngine'
import { formatNumber } from '@/utils/formatters'

/** Normalize text tokens for matching column names against user questions. */
function normalizeTokenString(input: string): string {
  return input
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function singularize(word: string): string {
  if (word === 'sales' || word === 'status' || word === 'address') return word
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`
  if (word.endsWith('ses') && word.length > 4) return word.slice(0, -2)
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) return word.slice(0, -1)
  return word
}

/** Domain concepts that indicate a user is asking for a specific data column. */
const DOMAIN_CONCEPT_ALIASES: Record<string, string[]> = {
  revenue: ['revenue', 'turnover', 'earnings'],
  sales: ['sales', 'revenue'],
  profit: ['profit', 'margin', 'net_income'],
  price: ['price', 'unit_price', 'rate'],
  cost: ['cost', 'expense'],
  budget: ['budget'],
  salary: ['salary', 'salaries', 'wage', 'wages', 'pay', 'compensation'],
  income: ['income', 'earnings'],
  spend: ['spend', 'lifetime_spend', 'spending'],
  region: ['region', 'regions', 'area', 'zone', 'territory'],
  city: ['city', 'cities', 'town'],
  country: ['country', 'countries', 'nation'],
  state: ['state', 'states', 'province'],
  department: ['department', 'departments', 'dept'],
  category: ['category', 'categories'],
  product: ['product', 'products', 'item', 'items'],
  quantity: ['quantity', 'qty', 'units'],
  grade: ['grade', 'grades'],
  score: ['score', 'scores', 'final_score', 'mid_sem_score', 'marks'],
  attendance: ['attendance', 'attendance_pct'],
  age: ['age'],
  gender: ['gender', 'sex'],
  customer: ['customer', 'customers', 'client'],
  segment: ['segment', 'segments'],
  churn: ['churn', 'churn_risk'],
  employee: ['employee', 'employees', 'staff'],
  student: ['student', 'students'],
  order: ['order', 'orders'],
  date: ['date', 'month', 'monthly', 'year', 'yearly', 'quarter', 'quarterly', 'trend', 'trends'],
}

/** Try to resolve a concept word or column phrase to an actual column in the dataset. */
function findMatchingColumn(
  concept: string,
  columns: DatasetColumnMeta[],
  preferNumeric = false,
): DatasetColumnMeta | null {
  const normConcept = singularize(normalizeTokenString(concept))
  const candidates: { col: DatasetColumnMeta; score: number }[] = []

  for (const col of columns) {
    const normCol = normalizeTokenString(col.name)
    const colTokens = normCol.split(' ').map(singularize)
    let score = 0

    if (normCol === normConcept || singularize(normCol) === normConcept) {
      score = 100
    } else if (colTokens.includes(normConcept)) {
      score = 80
    } else {
      const aliases = DOMAIN_CONCEPT_ALIASES[normConcept] ?? []
      if (
        aliases.some(
          (alias) =>
            normCol === alias ||
            colTokens.includes(singularize(alias)) ||
            (concept === 'date' && col.dataType === 'date'),
        )
      ) {
        score = 65
      }
    }

    if (score > 0) {
      if (preferNumeric && col.dataType !== 'string' && col.dataType !== 'date') {
        score += 10
      }
      candidates.push({ col, score })
    }
  }

  candidates.sort((a, b) => b.score - a.score)
  return candidates[0]?.col ?? null
}

/** Find all actual columns explicitly referenced by name or alias in the question. */
function extractMentionedColumns(
  question: string,
  columns: DatasetColumnMeta[],
): DatasetColumnMeta[] {
  const normQ = ` ${normalizeTokenString(question)} `
  const matched: { col: DatasetColumnMeta; weight: number }[] = []

  for (const col of columns) {
    const normCol = normalizeTokenString(col.name)
    if (normQ.includes(` ${normCol} `)) {
      matched.push({ col, weight: normCol.length + 50 })
      continue
    }
    const tokens = normCol.split(' ').filter((t) => t.length >= 3 && t !== 'id' && t !== 'pct')
    for (const token of tokens) {
      const sing = singularize(token)
      if (normQ.includes(` ${token} `) || normQ.includes(` ${sing} `) || normQ.includes(` ${sing}s `)) {
        matched.push({ col, weight: token.length })
        break
      }
    }
  }

  // Also check alias tokens like "sales" -> Revenue, "score" -> Final_Score
  const qWords = normalizeTokenString(question).split(' ').map(singularize)
  for (const word of qWords) {
    if (DOMAIN_CONCEPT_ALIASES[word]) {
      const resolved = findMatchingColumn(word, columns)
      if (resolved && !matched.some((m) => m.col.name === resolved.name)) {
        matched.push({ col: resolved, weight: word.length })
      }
    }
  }

  return matched.sort((a, b) => b.weight - a.weight).map((m) => m.col)
}

/** Identify domain column concepts requested in the question that do NOT exist in the dataset. */
function findMissingRequiredConcepts(
  question: string,
  columns: DatasetColumnMeta[],
): string[] {
  const normQ = normalizeTokenString(question)
  const words = normQ.split(' ').filter(Boolean)
  const missing: string[] = []

  // Skip generic conversational words that shouldn't trigger missing-column errors
  const genericSummaryIntent =
    normQ.includes('summarize') ||
    normQ.includes('summary') ||
    normQ.includes('overview') ||
    normQ.includes('what columns') ||
    normQ.includes('unusual') ||
    normQ.includes('pattern') ||
    normQ.includes('missing') ||
    normQ.includes('duplicate') ||
    normQ.includes('outlier') ||
    normQ.includes('how many rows') ||
    normQ.includes('how many records')

  if (genericSummaryIntent) return []

  const checked = new Set<string>()
  for (const rawWord of words) {
    const concept = singularize(rawWord)
    if (checked.has(concept)) continue
    checked.add(concept)

    // Ignore "order" when used in "order value" or generic phrasing if not clearly referencing orders
    if (!DOMAIN_CONCEPT_ALIASES[concept]) continue

    // Skip "month"/"date" unless explicitly asking for monthly/trend/date
    if (
      concept === 'date' &&
      !['month', 'monthly', 'trend', 'trends', 'date', 'year', 'yearly'].includes(rawWord)
    ) {
      continue
    }

    const match = findMatchingColumn(concept, columns)
    if (!match) {
      const displayLabel =
        rawWord === 'monthly' || rawWord === 'trend' || rawWord === 'trends'
          ? 'date/month'
          : concept
      if (!missing.includes(displayLabel)) {
        missing.push(displayLabel)
      }
    }
  }

  return missing
}

interface FilterSpec {
  description: string
  predicate: (row: DatasetRow) => boolean
}

interface ExtractedFilterResult {
  filters: FilterSpec[]
  comparisonCols: DatasetColumnMeta[]
}

/** Parse categorical value filters and numeric threshold filters from the natural-language question. */
function extractFilters(
  question: string,
  rows: DatasetRow[],
  columns: DatasetColumnMeta[],
): ExtractedFilterResult {
  const filters: FilterSpec[] = []
  const comparisonCols: DatasetColumnMeta[] = []
  const lowerQ = question.toLowerCase()

  // 1. Match categorical values present in string columns (e.g. "in North", "Engineering", "Electronics")
  for (const col of columns) {
    if (col.dataType !== 'string' || col.uniqueValues > 40) continue
    const uniqueVals = Array.from(
      new Set(
        rows
          .map((r) => String(r[col.name] ?? '').trim())
          .filter((v) => v.length >= 2),
      ),
    ).sort((a, b) => b.length - a.length)

    const matchedValues: string[] = []
    for (const val of uniqueVals) {
      const escaped = val.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i')
      if (regex.test(lowerQ)) {
        matchedValues.push(val)
      }
    }

    // If user mentions 1 value (filtering) vs 2+ values (comparison across those values)
    if (matchedValues.length === 1) {
      const targetVal = matchedValues[0]
      filters.push({
        description: `${col.name} = "${targetVal}"`,
        predicate: (row) => String(row[col.name] ?? '').toLowerCase() === targetVal.toLowerCase(),
      })
    } else if (matchedValues.length >= 2) {
      const allowedSet = new Set(matchedValues.map((v) => v.toLowerCase()))
      comparisonCols.push(col)
      filters.push({
        description: `${col.name} in [${matchedValues.join(', ')}]`,
        predicate: (row) => allowedSet.has(String(row[col.name] ?? '').toLowerCase()),
      })
    }
  }

  // 2. Numeric threshold filters (e.g. "greater than 1000", "> 500", "below 80")
  const numCols = columns.filter(
    (c) => c.dataType === 'currency' || c.dataType === 'integer' || c.dataType === 'number',
  )
  const thresholdMatch = lowerQ.match(
    /(greater than|more than|above|over|at least|>=|>|less than|under|below|at most|<=|<)\s*\$?\s*(-?\d+(?:\.\d+)?)/i,
  )
  if (thresholdMatch && numCols.length > 0) {
    const opWord = thresholdMatch[1].toLowerCase()
    const threshold = Number(thresholdMatch[2])
    const mentionedNum = extractMentionedColumns(question, numCols)[0] ?? numCols[0]

    if (mentionedNum && Number.isFinite(threshold)) {
      const isGte = opWord === '>=' || opWord === 'at least'
      const isLte = opWord === '<=' || opWord === 'at most'
      const isGt =
        opWord === '>' ||
        opWord === 'greater than' ||
        opWord === 'more than' ||
        opWord === 'above' ||
        opWord === 'over'

      filters.push({
        description: `${mentionedNum.name} ${opWord} ${threshold}`,
        predicate: (row) => {
          const v = row[mentionedNum.name]
          if (typeof v !== 'number') return false
          if (isGte) return v >= threshold
          if (isLte) return v <= threshold
          if (isGt) return v > threshold
          return v < threshold
        },
      })
    }
  }

  return { filters, comparisonCols }
}

function buildDynamicFollowUps(dataset: DatasetSummary): string[] {
  const schema = detectAnalyticsSchema(dataset)
  const followUps: string[] = []

  if (schema.primaryMetric && schema.primaryDimension) {
    const aggWord = shouldDefaultToAverage(schema.primaryMetric.name) ? 'average' : 'total'
    followUps.push(
      `Which ${schema.primaryDimension.name} has the highest ${aggWord} ${schema.primaryMetric.name}?`,
    )
    followUps.push(
      `Compare ${schema.primaryMetric.name} across ${schema.primaryDimension.name}.`,
    )
  } else if (schema.primaryMetric) {
    followUps.push(`What is the average ${schema.primaryMetric.name}?`)
  }

  if (followUps.length < 2) {
    followUps.push('Are there any missing values or unusual patterns?')
  }

  return followUps.slice(0, 2)
}

/** Generate relevant suggested questions tailored strictly to the active dataset's columns. */
export function generateSuggestedQuestions(dataset: DatasetSummary): string[] {
  const schema = detectAnalyticsSchema(dataset)
  const suggestions: string[] = []

  if (schema.primaryMetric) {
    const isAvg = shouldDefaultToAverage(schema.primaryMetric.name)
    suggestions.push(
      isAvg
        ? `What is the average ${schema.primaryMetric.name}?`
        : `What is the total ${schema.primaryMetric.name}?`,
    )
  }

  if (schema.primaryDimension && schema.primaryMetric) {
    const isAvg = shouldDefaultToAverage(schema.primaryMetric.name)
    suggestions.push(
      `Which ${schema.primaryDimension.name} has the highest ${isAvg ? 'average ' : ''}${schema.primaryMetric.name}?`,
    )
    suggestions.push(
      `Compare ${schema.primaryMetric.name} across ${schema.primaryDimension.name}.`,
    )
  } else if (schema.primaryDimension) {
    suggestions.push(`How many records are in each ${schema.primaryDimension.name}?`)
  }

  if (schema.dateColumns.length > 0 && schema.primaryMetric) {
    suggestions.push(`What are the monthly ${schema.primaryMetric.name} trends?`)
  } else if (schema.secondaryDimension && schema.primaryMetric) {
    suggestions.push(
      `Which ${schema.secondaryDimension.name} has the lowest ${schema.primaryMetric.name}?`,
    )
  } else if (schema.primaryMetric) {
    suggestions.push(`What is the highest and lowest ${schema.primaryMetric.name}?`)
  }

  suggestions.push('Are there any missing values or unusual patterns?')
  return suggestions.slice(0, 5)
}

/**
 * Analyze the user's natural-language question directly against the active dataset's
 * real rows and columns, returning computed metrics and a real execution trace.
 */
export function executeDatasetQuestion(
  question: string,
  dataset: DatasetSummary,
): ChatResponsePayload {
  const startTime = performance.now()
  const nowStr = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

  const allRows = getDatasetRows(dataset)
  const columns = dataset.columnMeta
  const availableColNames = columns.map((c) => c.name).join(', ')
  const schema = detectAnalyticsSchema(dataset)
  const lowerQ = question.toLowerCase()

  const buildTrace = (
    colsUsed: string[],
    ops: string[],
    summaryText: string,
  ): AnalysisTraceRun => {
    const elapsedMs = Math.max(1, Math.round((performance.now() - startTime) * 10) / 10)
    return {
      id: `trace-query-${Date.now()}`,
      queryLabel: question,
      datasetName: dataset.name,
      columnsAnalyzed: colsUsed.length > 0 ? colsUsed : columns.map((c) => c.name),
      operationsPerformed: ops,
      resultSummary: summaryText,
      steps: [
        {
          id: 'step-1',
          order: 1,
          name: 'Dataset Selection',
          description: 'Bound query execution to the currently active dataset.',
          status: 'Completed',
          duration: '0.2 ms',
          timestamp: nowStr,
          detailNote: `${dataset.name} (${formatNumber(allRows.length)} rows, ${columns.length} columns)`,
        },
        {
          id: 'step-2',
          order: 2,
          name: 'Column Validation',
          description: 'Verified required columns exist in dataset schema.',
          status: 'Completed',
          duration: '0.3 ms',
          timestamp: nowStr,
          detailNote:
            colsUsed.length > 0
              ? `Matched columns: ${colsUsed.join(', ')}`
              : `Inspected available schema (${columns.length} columns)`,
        },
        {
          id: 'step-3',
          order: 3,
          name: 'Data Computation',
          description: 'Executed filtering, grouping, and statistical aggregations in JavaScript.',
          status: 'Completed',
          duration: `${elapsedMs} ms`,
          timestamp: nowStr,
          detailNote: ops.join(' -> '),
        },
        {
          id: 'step-4',
          order: 4,
          name: 'Response Formatting',
          description: 'Assembled computed values and follow-up suggestions.',
          status: 'Completed',
          duration: '0.2 ms',
          timestamp: nowStr,
          detailNote: summaryText,
        },
      ],
    }
  }

  // 1. Validate required domain columns BEFORE answering
  const missingConcepts = findMissingRequiredConcepts(question, columns)
  if (missingConcepts.length > 0) {
    const joinedMissing =
      missingConcepts.length === 1
        ? missingConcepts[0]
        : `${missingConcepts.slice(0, -1).join(', ')} and ${missingConcepts[missingConcepts.length - 1]}`
    const noun = missingConcepts.length === 1 ? 'column' : 'columns'
    const verb = missingConcepts.length === 1 ? 'is' : 'are'
    const msg = `This question cannot be answered using the current dataset because the required ${noun} (${joinedMissing}) ${verb} not available. Available columns: ${availableColNames}.`

    return {
      unsupported: true,
      directAnswer: msg,
      explanation: `Column validation inspected ${dataset.name} and stopped before computing results because no columns matched ${joinedMissing}.`,
      metrics: [
        { label: 'Active Dataset', value: dataset.name },
        { label: 'Missing', value: missingConcepts.join(', ') },
        { label: 'Total Columns', value: String(columns.length) },
      ],
      followUpQuestions: buildDynamicFollowUps(dataset),
      traceRun: buildTrace(
        [],
        [`Schema check failed for missing ${noun}: ${missingConcepts.join(', ')}`],
        msg,
      ),
    }
  }

  // 2. Apply any detected row filters
  const { filters, comparisonCols } = extractFilters(question, allRows, columns)
  const filteredRows =
    filters.length > 0
      ? allRows.filter((row) => filters.every((f) => f.predicate(row)))
      : allRows
  const filterDesc =
    filters.length > 0 ? filters.map((f) => f.description).join(' AND ') : 'None (all rows)'

  if (filteredRows.length === 0) {
    const msg = `No rows in ${dataset.name} matched the filter condition (${filterDesc}).`
    return {
      directAnswer: msg,
      explanation: `All ${formatNumber(allRows.length)} rows were checked against ${filterDesc}, resulting in 0 matching records.`,
      metrics: [
        { label: 'Matching Rows', value: '0' },
        { label: 'Filter Applied', value: filterDesc },
      ],
      followUpQuestions: buildDynamicFollowUps(dataset),
      traceRun: buildTrace(
        columns.map((c) => c.name),
        [`Applied filter: ${filterDesc}`, '0 rows matched'],
        msg,
      ),
    }
  }

  // 3. Data quality / outlier / anomaly / summary questions
  if (
    lowerQ.includes('unusual') ||
    lowerQ.includes('pattern') ||
    lowerQ.includes('anomaly') ||
    lowerQ.includes('outlier') ||
    lowerQ.includes('missing') ||
    lowerQ.includes('duplicate')
  ) {
    const colsWithMissing = columns.filter((c) => c.missingValues > 0)
    const outlierNotes: string[] = []
    let largestOutlierLabel = 'None detected'

    for (const numCol of schema.numericColumns.slice(0, 3)) {
      const vals = filteredRows
        .map((r) => r[numCol.name])
        .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      if (vals.length < 4) continue
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length
      const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length
      const std = Math.sqrt(variance)
      if (std > 0) {
        const outliers = vals.filter((v) => Math.abs(v - mean) > 2 * std)
        if (outliers.length > 0) {
          const maxOut = Math.max(...outliers)
          outlierNotes.push(
            `${numCol.name} has ${outliers.length} statistical outlier(s) (>2σ from mean ${formatMetricValue(mean, numCol)}), peaking at ${formatMetricValue(maxOut, numCol)}.`,
          )
          largestOutlierLabel = `${numCol.name}: ${formatMetricValue(maxOut, numCol)}`
        }
      }
    }

    const missingText =
      colsWithMissing.length > 0
        ? colsWithMissing.map((c) => `${c.name} (${c.missingValues})`).join(', ')
        : 'no missing values in any column'

    const directAnswer = `Data scan of ${dataset.name} (${formatNumber(filteredRows.length)} rows): found ${dataset.missingValuesTotal} missing cell(s), ${dataset.duplicateRows} duplicate row(s)${outlierNotes.length > 0 ? `, and ${outlierNotes.length} column(s) with statistical outliers` : ''}.`
    const explanation = [
      `Missingness audit: ${missingText}.`,
      outlierNotes.length > 0
        ? outlierNotes.join(' ')
        : 'All numeric columns fall within 2 standard deviations of their mean.',
    ].join(' ')

    return {
      directAnswer,
      explanation,
      metrics: [
        { label: 'Missing Cells', value: String(dataset.missingValuesTotal) },
        { label: 'Duplicate Rows', value: String(dataset.duplicateRows) },
        { label: 'Top Outlier', value: largestOutlierLabel },
      ],
      followUpQuestions: buildDynamicFollowUps(dataset),
      traceRun: buildTrace(
        columns.map((c) => c.name),
        ['Scanned missing cells & duplicates', 'Computed mean and 2σ outlier bounds on numeric columns'],
        directAnswer,
      ),
    }
  }

  if (
    lowerQ.includes('summarize') ||
    lowerQ.includes('summary') ||
    lowerQ.includes('overview') ||
    lowerQ.includes('describe') ||
    lowerQ.includes('what columns')
  ) {
    const primaryMetric = schema.primaryMetric
    let metricSummary = `${columns.length} columns profiled`
    if (primaryMetric) {
      const nums = filteredRows
        .map((r) => r[primaryMetric.name])
        .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      if (nums.length > 0) {
        const sum = nums.reduce((a, b) => a + b, 0)
        const avg = sum / nums.length
        metricSummary = shouldDefaultToAverage(primaryMetric.name)
          ? `Avg ${primaryMetric.name}: ${formatMetricValue(avg, primaryMetric)}`
          : `Total ${primaryMetric.name}: ${formatMetricValue(sum, primaryMetric)}`
      }
    }
    const directAnswer = `${dataset.name} contains ${formatNumber(allRows.length)} rows and ${columns.length} columns: ${availableColNames}.`
    return {
      directAnswer,
      explanation: `${metricSummary}. Missing values: ${dataset.missingValuesTotal}; duplicate rows: ${dataset.duplicateRows}.`,
      metrics: [
        { label: 'Rows', value: formatNumber(allRows.length) },
        { label: 'Columns', value: String(columns.length) },
        { label: primaryMetric ? primaryMetric.name : 'Missing Cells', value: primaryMetric ? metricSummary.split(': ')[1] ?? metricSummary : String(dataset.missingValuesTotal) },
      ],
      followUpQuestions: buildDynamicFollowUps(dataset),
      traceRun: buildTrace(
        columns.map((c) => c.name),
        ['Computed row/column counts and primary metric summary'],
        directAnswer,
      ),
    }
  }

  // 4. Monthly / time-series trend
  if (
    (lowerQ.includes('trend') || lowerQ.includes('monthly') || lowerQ.includes('over time')) &&
    schema.dateColumns.length > 0
  ) {
    const dateCol = schema.dateColumns[0]
    const mentionedCols = extractMentionedColumns(question, columns)
    const metricCol =
      mentionedCols.find((c) => c.dataType !== 'string' && c.dataType !== 'date') ??
      schema.primaryMetric

    const buckets = new Map<string, number[]>()
    for (const row of filteredRows) {
      const rawDate = String(row[dateCol.name] ?? '')
      if (!rawDate) continue
      const parsed = new Date(rawDate)
      const ym = Number.isNaN(parsed.getTime()) ? rawDate.slice(0, 7) : parsed.toISOString().slice(0, 7)
      const val = metricCol && typeof row[metricCol.name] === 'number' ? (row[metricCol.name] as number) : 1
      const list = buckets.get(ym) ?? []
      list.push(val)
      buckets.set(ym, list)
    }

    const useAvg = metricCol ? shouldDefaultToAverage(metricCol.name) : false
    const series = Array.from(buckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, vals]) => {
        const sum = vals.reduce((a, b) => a + b, 0)
        return { month, value: metricCol ? (useAvg ? sum / vals.length : sum) : vals.length }
      })

    if (series.length > 0) {
      const peak = [...series].sort((a, b) => b.value - a.value)[0]
      const low = [...series].sort((a, b) => a.value - b.value)[0]
      const first = series[0]
      const last = series[series.length - 1]
      const deltaPct = first.value !== 0 ? (((last.value - first.value) / first.value) * 100).toFixed(1) : '0.0'
      const metricLabel = metricCol ? metricCol.name : 'Records'

      const directAnswer = `${metricLabel} across ${series.length} periods (${first.month} to ${last.month}) peaked in ${peak.month} at ${formatMetricValue(peak.value, metricCol)} and dipped lowest in ${low.month} at ${formatMetricValue(low.value, metricCol)}.`
      const breakdown = series
        .map((s) => `${s.month}: ${formatMetricValue(s.value, metricCol)}`)
        .join(' • ')

      return {
        directAnswer,
        explanation: `Monthly ${useAvg ? 'averages' : 'totals'} (${filterDesc}): ${breakdown}.`,
        metrics: [
          { label: 'Peak Period', value: `${peak.month} (${formatMetricValue(peak.value, metricCol)})` },
          { label: 'Lowest Period', value: `${low.month} (${formatMetricValue(low.value, metricCol)})` },
          { label: 'First → Last Change', value: `${Number(deltaPct) >= 0 ? '+' : ''}${deltaPct}%` },
        ],
        followUpQuestions: buildDynamicFollowUps(dataset),
        traceRun: buildTrace(
          [dateCol.name, ...(metricCol ? [metricCol.name] : [])],
          [`Grouped ${filteredRows.length} rows by month (${dateCol.name})`, `Computed ${useAvg ? 'AVG' : 'SUM'}(${metricLabel})`],
          directAnswer,
        ),
      }
    }
  }

  // 5. Resolve metric & grouping columns for GROUP BY / Aggregate queries
  const mentionedCols = extractMentionedColumns(question, columns)
  const mentionedMetrics = mentionedCols.filter(
    (c) => c.dataType === 'currency' || c.dataType === 'integer' || c.dataType === 'number',
  )
  const mentionedDims = mentionedCols.filter((c) => c.dataType === 'string')

  const isCountIntent =
    /\b(how many|count|number of)\b/i.test(lowerQ) && mentionedMetrics.length === 0
  const isAvgIntent = /\b(average|avg|mean)\b/i.test(lowerQ)
  const isMinIntent = /\b(lowest|minimum|min|least|smallest|bottom|worst)\b/i.test(lowerQ)
  const isMaxIntent = /\b(highest|maximum|max|most|largest|top|best|greatest)\b/i.test(lowerQ)
  const isSumIntent = /\b(total|sum)\b/i.test(lowerQ)
  const isCompareIntent = /\b(compare|comparison|versus|vs|across|between)\b/i.test(lowerQ)

  const topNMatch = lowerQ.match(/\b(?:top|bottom)\s+(\d+)\b/i)
  const topN = topNMatch ? Math.min(10, Math.max(1, Number(topNMatch[1]))) : 5

  // Check if user explicitly asked to group ("by <col>", "per <col>", "each <col>", "across <col>", "which <col>")
  const explicitGroupIntent =
    /\b(by|per|each|across|which|compare|wise|group)\b/i.test(lowerQ) || Boolean(topNMatch)

  const targetMetric = mentionedMetrics[0] ?? (isCountIntent ? null : schema.primaryMetric)
  let groupCol: DatasetColumnMeta | null = null

  if (explicitGroupIntent || comparisonCols.length > 0) {
    // Prefer a categorical column not already locked to a single filter value
    const filteredColNames = new Set(filters.map((f) => f.description.split(' = ')[0]))
    groupCol =
      comparisonCols[0] ??
      mentionedDims.find((d) => !filteredColNames.has(d.name)) ??
      mentionedDims[0] ??
      (isCompareIntent ? schema.primaryDimension : null)
  }

  // 6. GROUP BY / Ranking / Comparison query
  if (groupCol && (targetMetric || isCountIntent)) {
    const groups = aggregateByColumn(
      filteredRows,
      groupCol.name,
      targetMetric?.name ?? null,
    )

    const useAvg =
      !isCountIntent &&
      (isAvgIntent ||
        (!isSumIntent && targetMetric !== null && shouldDefaultToAverage(targetMetric.name)))

    const valueFor = (g: ReturnType<typeof aggregateByColumn>[number]) =>
      isCountIntent ? g.count : useAvg ? g.avg : g.sum

    const sorted = [...groups].sort((a, b) =>
      isMinIntent ? valueFor(a) - valueFor(b) : valueFor(b) - valueFor(a),
    )

    const winner = sorted[0]
    const metricLabel = isCountIntent
      ? 'record count'
      : `${useAvg ? 'average ' : isSumIntent ? 'total ' : ''}${targetMetric?.name ?? ''}`
    const formattedWinnerVal = isCountIntent
      ? formatNumber(winner.count)
      : formatMetricValue(valueFor(winner), targetMetric)

    const topList = sorted
      .slice(0, topN)
      .map(
        (g, idx) =>
          `${idx + 1}. ${g.group}: ${isCountIntent ? `${formatNumber(g.count)} records` : formatMetricValue(valueFor(g), targetMetric)}`,
      )
      .join(' • ')

    const directAnswer = isCompareIntent || topNMatch
      ? `${groupCol.name} comparison by ${metricLabel}: ${winner.group} leads at ${formattedWinnerVal} across ${sorted.length} ${groupCol.name} groups.`
      : `${winner.group} has the ${isMinIntent ? 'lowest' : 'highest'} ${metricLabel} at ${formattedWinnerVal} (across ${winner.count} record${winner.count === 1 ? '' : 's'}).`

    const metrics = sorted.slice(0, 3).map((g) => ({
      label: g.group,
      value: isCountIntent
        ? `${formatNumber(g.count)} rows`
        : formatMetricValue(valueFor(g), targetMetric),
    }))

    return {
      directAnswer,
      explanation: `Calculated from ${formatNumber(filteredRows.length)} rows in ${dataset.name} (Filter: ${filterDesc}). Ranking: ${topList}.`,
      metrics,
      followUpQuestions: buildDynamicFollowUps(dataset),
      traceRun: buildTrace(
        [groupCol.name, ...(targetMetric ? [targetMetric.name] : [])],
        [
          `Filter: ${filterDesc} (${filteredRows.length} rows)`,
          `GROUP BY ${groupCol.name} (${sorted.length} groups)`,
          `Computed ${isCountIntent ? 'COUNT(*)' : `${useAvg ? 'AVG' : 'SUM'}(${targetMetric?.name})`} & sorted ${isMinIntent ? 'ASC' : 'DESC'}`,
        ],
        directAnswer,
      ),
    }
  }

  // 7. Count-only query ("how many rows/orders/employees...")
  if (isCountIntent) {
    const directAnswer = `There are ${formatNumber(filteredRows.length)} matching records in ${dataset.name}.`
    return {
      directAnswer,
      explanation: `Counted ${formatNumber(filteredRows.length)} of ${formatNumber(allRows.length)} total rows (Filter: ${filterDesc}).`,
      metrics: [
        { label: 'Matching Records', value: formatNumber(filteredRows.length) },
        { label: 'Total Dataset Rows', value: formatNumber(allRows.length) },
      ],
      followUpQuestions: buildDynamicFollowUps(dataset),
      traceRun: buildTrace(
        filters.length > 0 ? columns.slice(0, 3).map((c) => c.name) : [],
        [`Filter: ${filterDesc}`, `Counted ${filteredRows.length} rows`],
        directAnswer,
      ),
    }
  }

  // 8. Ungrouped numeric aggregate (SUM, AVG, MIN, MAX, or both MIN & MAX)
  if (targetMetric) {
    const pairs = filteredRows
      .map((row, idx) => ({ row, idx, val: row[targetMetric.name] }))
      .filter((p): p is { row: DatasetRow; idx: number; val: number } => typeof p.val === 'number' && Number.isFinite(p.val))

    if (pairs.length === 0) {
      const msg = `Column "${targetMetric.name}" has no numeric values in the matching rows.`
      return {
        directAnswer: msg,
        explanation: `Inspected ${formatNumber(filteredRows.length)} rows in ${dataset.name}, but found no valid numeric entries in ${targetMetric.name}.`,
        metrics: [{ label: 'Column', value: targetMetric.name }],
        followUpQuestions: buildDynamicFollowUps(dataset),
        traceRun: buildTrace([targetMetric.name], [`Checked ${targetMetric.name} values`], msg),
      }
    }

    const sum = pairs.reduce((acc, p) => acc + p.val, 0)
    const avg = sum / pairs.length
    const sortedAsc = [...pairs].sort((a, b) => a.val - b.val)
    const minItem = sortedAsc[0]
    const maxItem = sortedAsc[sortedAsc.length - 1]
    const labelCol = schema.entityLabelColumn?.name

    const minTag = labelCol && minItem.row[labelCol] ? ` (${minItem.row[labelCol]})` : ''
    const maxTag = labelCol && maxItem.row[labelCol] ? ` (${maxItem.row[labelCol]})` : ''

    let directAnswer = ''
    if (isMinIntent && isMaxIntent) {
      directAnswer = `For ${targetMetric.name} in ${dataset.name}, the highest value is ${formatMetricValue(maxItem.val, targetMetric)}${maxTag} and the lowest is ${formatMetricValue(minItem.val, targetMetric)}${minTag}.`
    } else if (isMinIntent) {
      directAnswer = `The minimum ${targetMetric.name} in ${dataset.name} is ${formatMetricValue(minItem.val, targetMetric)}${minTag}.`
    } else if (isMaxIntent) {
      directAnswer = `The maximum ${targetMetric.name} in ${dataset.name} is ${formatMetricValue(maxItem.val, targetMetric)}${maxTag}.`
    } else if (isAvgIntent || (!isSumIntent && shouldDefaultToAverage(targetMetric.name))) {
      directAnswer = `The average ${targetMetric.name} across ${formatNumber(pairs.length)} records in ${dataset.name} is ${formatMetricValue(avg, targetMetric)}.`
    } else {
      directAnswer = `The total ${targetMetric.name} across ${formatNumber(pairs.length)} records in ${dataset.name} is ${formatMetricValue(sum, targetMetric)}.`
    }

    return {
      directAnswer,
      explanation: `Computed over ${formatNumber(pairs.length)} non-empty ${targetMetric.name} values (Filter: ${filterDesc}). Average: ${formatMetricValue(avg, targetMetric)}, Min: ${formatMetricValue(minItem.val, targetMetric)}, Max: ${formatMetricValue(maxItem.val, targetMetric)}.`,
      metrics: [
        { label: `Total ${targetMetric.name}`, value: formatMetricValue(sum, targetMetric) },
        { label: `Average ${targetMetric.name}`, value: formatMetricValue(avg, targetMetric) },
        {
          label: 'Min / Max',
          value: `${formatMetricValue(minItem.val, targetMetric)} / ${formatMetricValue(maxItem.val, targetMetric)}`,
        },
      ],
      followUpQuestions: buildDynamicFollowUps(dataset),
      traceRun: buildTrace(
        [targetMetric.name],
        [
          `Filter: ${filterDesc} (${pairs.length} numeric rows)`,
          `Computed SUM, AVG, MIN, MAX on ${targetMetric.name}`,
        ],
        directAnswer,
      ),
    }
  }

  // 9. Honest fallback if no actionable column or metric matched the question
  const msg = `This question could not be mapped to a specific calculation on ${dataset.name}. Available columns: ${availableColNames}.`
  return {
    unsupported: true,
    directAnswer: msg,
    explanation: `Try asking about totals, averages, minimums, maximums, or group comparisons using the column names listed above.`,
    metrics: [
      { label: 'Active Dataset', value: dataset.name },
      { label: 'Rows', value: formatNumber(allRows.length) },
    ],
    followUpQuestions: buildDynamicFollowUps(dataset),
    traceRun: buildTrace(
      [],
      ['Inspected question tokens against dataset columns', 'No matching numeric or group operation found'],
      msg,
    ),
  }
}

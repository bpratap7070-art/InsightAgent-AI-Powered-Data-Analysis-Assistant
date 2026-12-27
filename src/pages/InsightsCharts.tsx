import { useEffect, useMemo, useState } from 'react'
import {
  Award,
  DollarSign,
  Filter,
  FilterX,
  MapPin,
  Package,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { useAppContext } from '@/context/AppContext'
import { cn } from '@/lib/utils'
import {
  computeChartsData,
  computeDynamicInsights,
  detectAnalyticsSchema,
  formatMetricValue,
  getDatasetRows,
} from '@/utils/analyticsEngine'

const PIE_COLORS = ['#4f46e5', '#0d9488', '#6366f1', '#06b6d4', '#818cf8', '#14b8a6']

const INSIGHT_ICONS = {
  'trending-up': TrendingUp,
  award: Award,
  'map-pin': MapPin,
  package: Package,
}

const CHART_TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: 'hsl(var(--card))',
  borderColor: 'hsl(var(--border))',
  borderRadius: '0.75rem',
  color: 'hsl(var(--foreground))',
  fontSize: '12px',
  boxShadow: '0 8px 24px -4px rgb(15 23 42 / 0.12)',
}

export function InsightsCharts() {
  const { activeDataset } = useAppContext()
  const schema = useMemo(() => detectAnalyticsSchema(activeDataset), [activeDataset])
  const allRows = useMemo(() => getDatasetRows(activeDataset), [activeDataset])

  const [selectedMetricName, setSelectedMetricName] = useState<string>(
    schema.primaryMetric?.name ?? '',
  )
  const [primaryFilter, setPrimaryFilter] = useState<string>('All')
  const [secondaryFilter, setSecondaryFilter] = useState<string>('All')

  // Reset filters and metric selection whenever active dataset changes
  useEffect(() => {
    setSelectedMetricName(schema.primaryMetric?.name ?? '')
    setPrimaryFilter('All')
    setSecondaryFilter('All')
  }, [activeDataset.id, schema.primaryMetric?.name])

  const activeMetricMeta = useMemo(
    () =>
      schema.numericColumns.find((c) => c.name === selectedMetricName) ??
      schema.primaryMetric,
    [schema.numericColumns, schema.primaryMetric, selectedMetricName],
  )

  const primaryDimName = schema.primaryDimension?.name ?? null
  const secondaryDimName = schema.secondaryDimension?.name ?? null
  const dateColName = schema.dateColumns[0]?.name ?? null
  const entityColName = schema.entityLabelColumn?.name ?? null

  const primaryOptions = useMemo(() => {
    if (!primaryDimName) return []
    return Array.from(
      new Set(allRows.map((r) => String(r[primaryDimName] ?? '')).filter(Boolean)),
    ).sort()
  }, [allRows, primaryDimName])

  const secondaryOptions = useMemo(() => {
    if (!secondaryDimName) return []
    return Array.from(
      new Set(allRows.map((r) => String(r[secondaryDimName] ?? '')).filter(Boolean)),
    ).sort()
  }, [allRows, secondaryDimName])

  const filteredRows = useMemo(() => {
    return allRows.filter((row) => {
      if (primaryDimName && primaryFilter !== 'All') {
        if (String(row[primaryDimName] ?? '') !== primaryFilter) return false
      }
      if (secondaryDimName && secondaryFilter !== 'All') {
        if (String(row[secondaryDimName] ?? '') !== secondaryFilter) return false
      }
      return true
    })
  }, [allRows, primaryDimName, primaryFilter, secondaryDimName, secondaryFilter])

  const chartsData = useMemo(
    () =>
      computeChartsData(
        activeDataset,
        filteredRows,
        activeMetricMeta,
        primaryDimName,
        secondaryDimName,
        dateColName,
        entityColName,
      ),
    [
      activeDataset,
      filteredRows,
      activeMetricMeta,
      primaryDimName,
      secondaryDimName,
      dateColName,
      entityColName,
    ],
  )

  const dynamicInsights = useMemo(
    () =>
      computeDynamicInsights(
        activeDataset,
        filteredRows,
        activeMetricMeta,
        primaryDimName,
        secondaryDimName,
      ),
    [activeDataset, filteredRows, activeMetricMeta, primaryDimName, secondaryDimName],
  )

  const activeFilterCount =
    (primaryFilter !== 'All' ? 1 : 0) + (secondaryFilter !== 'All' ? 1 : 0)

  const resetFilters = () => {
    setPrimaryFilter('All')
    setSecondaryFilter('All')
  }

  const formatChartNumber = (val: unknown) =>
    formatMetricValue(Number(val ?? 0), activeMetricMeta)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Analytics &amp; Insights
          </h2>
          <p className="text-sm text-muted-foreground">
            Interactive visualizations computed directly from {activeDataset.name} ({activeDataset.rows} rows).
          </p>
        </div>
        <Badge variant="outline" className="w-fit font-mono text-xs">
          {activeDataset.name}
        </Badge>
      </div>

      <Card className="border-border/90 bg-card/90">
        <CardContent className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground lg:hidden">
            <Filter className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <Badge variant="default" className="text-[10px]">
                {activeFilterCount} active
              </Badge>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:flex-1">
            {schema.numericColumns.length > 0 && (
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-metric"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Metric Column
                </label>
                <Select
                  id="filter-metric"
                  value={activeMetricMeta?.name ?? ''}
                  onChange={(e) => setSelectedMetricName(e.target.value)}
                >
                  {schema.numericColumns.map((col) => (
                    <option key={col.name} value={col.name}>
                      {col.name}
                    </option>
                  ))}
                </Select>
              </div>
            )}

            {primaryDimName && (
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-primary-dim"
                  className="text-xs font-medium text-muted-foreground"
                >
                  {primaryDimName}
                </label>
                <Select
                  id="filter-primary-dim"
                  value={primaryFilter}
                  onChange={(e) => setPrimaryFilter(e.target.value)}
                >
                  <option value="All">All {primaryDimName}</option>
                  {primaryOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </Select>
              </div>
            )}

            {secondaryDimName && (
              <div className="space-y-1.5">
                <label
                  htmlFor="filter-secondary-dim"
                  className="text-xs font-medium text-muted-foreground"
                >
                  {secondaryDimName}
                </label>
                <Select
                  id="filter-secondary-dim"
                  value={secondaryFilter}
                  onChange={(e) => setSecondaryFilter(e.target.value)}
                >
                  <option value="All">All {secondaryDimName}</option>
                  {secondaryOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeFilterCount > 0 && (
              <Badge variant="default" className="hidden lg:inline-flex">
                {activeFilterCount} active
              </Badge>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              disabled={activeFilterCount === 0}
            >
              <FilterX className="h-4 w-4" />
              Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {chartsData.summary.primaryTotalOrAvgLabel}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <DollarSign className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold tabular-nums text-foreground">
              {chartsData.summary.primaryTotalOrAvgValue}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Computed from filtered rows</p>
          </CardContent>
        </Card>

        <Card className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Matching Records
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400">
              <ShoppingCart className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold tabular-nums text-foreground">
              {chartsData.summary.recordCount}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Rows matching active filters</p>
          </CardContent>
        </Card>

        <Card className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {chartsData.summary.averageLabel}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold tabular-nums text-foreground">
              {chartsData.summary.averageValue}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Arithmetic mean across rows</p>
          </CardContent>
        </Card>

        <Card className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {chartsData.summary.topGroupTitle}
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400">
              <Award className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="truncate font-display text-2xl font-bold text-foreground">
              {chartsData.summary.topGroupValue}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Highest-performing group</p>
          </CardContent>
        </Card>
      </div>

      {filteredRows.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm font-medium text-foreground">
              No records match your current filter combination.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Reset the filters above to restore the charts.
            </p>
            <Button variant="outline" size="sm" className="mt-4" onClick={resetFilters}>
              Reset Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="transition-all duration-200 hover:border-indigo-300/60 hover:shadow-elevated dark:hover:border-indigo-700/60">
            <CardHeader className="pb-3">
              <CardTitle>{chartsData.trendChart.title}</CardTitle>
              <CardDescription>{chartsData.trendChart.description}</CardDescription>
            </CardHeader>
            <CardContent className="h-72 pt-2">
              {chartsData.trendChart.data.length === 0 ? (
                <div className="flex h-full items-center justify-center text-center text-xs text-muted-foreground">
                  No numeric or date column available in {activeDataset.name} for trend plotting.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartsData.trendChart.data} margin={{ top: 8, right: 16, left: 4, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      formatter={(val) => formatChartNumber(val)}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      name={activeMetricMeta?.name ?? 'Value'}
                      stroke="#4f46e5"
                      strokeWidth={2.75}
                      dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#ffffff' }}
                      activeDot={{ r: 6, fill: '#0d9488' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="transition-all duration-200 hover:border-indigo-300/60 hover:shadow-elevated dark:hover:border-indigo-700/60">
            <CardHeader className="pb-3">
              <CardTitle>{chartsData.primaryGroupChart.title}</CardTitle>
              <CardDescription>{chartsData.primaryGroupChart.description}</CardDescription>
            </CardHeader>
            <CardContent className="h-72 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartsData.primaryGroupChart.data} margin={{ top: 8, right: 16, left: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(val) => formatChartNumber(val)}
                  />
                  <Bar
                    dataKey="value"
                    name={activeMetricMeta?.name ?? 'Count'}
                    fill="#4f46e5"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="transition-all duration-200 hover:border-indigo-300/60 hover:shadow-elevated dark:hover:border-indigo-700/60">
            <CardHeader className="pb-3">
              <CardTitle>{chartsData.secondaryShareChart.title}</CardTitle>
              <CardDescription>{chartsData.secondaryShareChart.description}</CardDescription>
            </CardHeader>
            <CardContent className="h-72 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartsData.secondaryShareChart.data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={90}
                    paddingAngle={4}
                    stroke="hsl(var(--card))"
                    strokeWidth={2}
                  >
                    {chartsData.secondaryShareChart.data.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(val) => formatChartNumber(val)}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="transition-all duration-200 hover:border-indigo-300/60 hover:shadow-elevated dark:hover:border-indigo-700/60">
            <CardHeader className="pb-3">
              <CardTitle>{chartsData.topEntitiesChart.title}</CardTitle>
              <CardDescription>{chartsData.topEntitiesChart.description}</CardDescription>
            </CardHeader>
            <CardContent className="h-72 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartsData.topEntitiesChart.data}
                  layout="vertical"
                  margin={{ top: 8, right: 20, left: 16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={126}
                    tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(val) => formatChartNumber(val)}
                  />
                  <Bar
                    dataKey="value"
                    name={activeMetricMeta?.name ?? 'Value'}
                    fill="#0d9488"
                    radius={[0, 8, 8, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border/60 pb-4">
          <div>
            <CardTitle>Generated Insights</CardTitle>
            <CardDescription>
              Automated plain-language findings calculated from {activeDataset.name}.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 pt-5 md:grid-cols-2">
          {dynamicInsights.map((insight, idx) => {
            const Icon = INSIGHT_ICONS[insight.iconName]
            const isTeal = idx % 2 === 1
            return (
              <div
                key={insight.id}
                className={cn(
                  'flex items-start gap-3.5 rounded-xl border border-border/90 bg-muted/20 p-4 transition-all duration-150 hover:bg-muted/40',
                  isTeal ? 'border-l-4 border-l-teal-500' : 'border-l-4 border-l-indigo-500',
                )}
              >
                <div
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                    isTeal
                      ? 'bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400'
                      : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-sm font-semibold text-foreground">
                      {insight.title}
                    </h4>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums',
                        isTeal
                          ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                          : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
                      )}
                    >
                      {insight.metricValue}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {insight.description}
                  </p>
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}

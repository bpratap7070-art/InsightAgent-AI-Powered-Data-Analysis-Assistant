import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Database,
  FileSpreadsheet,
  MessageSquareText,
  Rows3,
  UploadCloud,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAppContext } from '@/context/AppContext'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/utils/formatters'

export function Dashboard() {
  const navigate = useNavigate()
  const {
    datasets,
    activeDataset,
    setActiveDatasetId,
    questionsAskedCount,
    traceRuns,
  } = useAppContext()

  const overviewCards = [
    {
      id: 'total-datasets',
      label: 'Total Datasets',
      value: String(datasets.length),
      helperText: 'Datasets loaded in workspace',
      trend: 'Active',
      Icon: Database,
    },
    {
      id: 'active-rows',
      label: 'Active Dataset Rows',
      value: formatNumber(activeDataset.rows),
      helperText: `${activeDataset.name} (${activeDataset.columns} cols)`,
      trend: activeDataset.fileType,
      Icon: Rows3,
    },
    {
      id: 'questions-asked',
      label: 'Questions Asked',
      value: String(questionsAskedCount),
      helperText: 'Natural-language queries run',
      trend: 'Session',
      Icon: MessageSquareText,
    },
    {
      id: 'analyses-completed',
      label: 'Analyses Completed',
      value: String(traceRuns.length),
      helperText: 'Recorded workflow traces',
      trend: 'Completed',
      Icon: Activity,
    },
  ]

  const handleOpenDataset = (datasetId: string) => {
    setActiveDatasetId(datasetId)
    navigate('/preview')
  }

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden border-border/90 bg-gradient-to-br from-indigo-50/75 via-card to-teal-50/45 dark:from-indigo-950/35 dark:via-card dark:to-teal-950/20">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-400/10 blur-3xl dark:bg-indigo-500/15"
          aria-hidden="true"
        />
        <CardContent className="relative flex flex-col gap-5 p-6 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="font-normal text-muted-foreground">
                Active: {activeDataset.name} ({formatNumber(activeDataset.rows)} rows)
              </Badge>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
              Welcome to InsightAgent
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Turn your data into meaningful insights through natural language. Upload spreadsheets,
              explore column profiles, ask plain-English questions, and inspect transparent analysis workflows.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button size="lg" onClick={() => navigate('/upload')}>
              <UploadCloud className="h-4 w-4" />
              Upload Dataset
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/ask')}>
              <MessageSquareText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Ask a Question
            </Button>
          </div>
        </CardContent>
      </Card>

      <section aria-label="Overview Metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewCards.map((item, idx) => {
          const Icon = item.Icon
          const isTeal = idx % 2 === 1
          return (
            <Card
              key={item.id}
              className="group relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300/60 hover:shadow-elevated dark:hover:border-indigo-700/60"
            >
              <div
                className={cn(
                  'h-0.5 w-full',
                  isTeal
                    ? 'bg-gradient-to-r from-teal-500/70 to-transparent'
                    : 'bg-gradient-to-r from-indigo-500/70 to-transparent',
                )}
                aria-hidden="true"
              />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pt-4">
                <CardTitle className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </CardTitle>
                <div
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
                    isTeal
                      ? 'bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400'
                      : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pb-5">
                <div className="font-display text-3xl font-bold tracking-tight tabular-nums text-foreground">
                  {item.value}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="truncate">{item.helperText}</span>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                      isTeal
                        ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                        : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
                    )}
                  >
                    {item.trend}
                  </span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 overflow-hidden">
          <CardHeader className="flex flex-col gap-2 border-b border-border/60 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Recent Datasets</CardTitle>
              <CardDescription>
                Datasets available in your workspace. Select one to inspect rows and schema.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {datasets.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-muted-foreground">
                No datasets loaded yet. Upload a CSV or Excel file to begin.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Dataset Name</TableHead>
                    <TableHead>File Type</TableHead>
                    <TableHead>Rows</TableHead>
                    <TableHead>Columns</TableHead>
                    <TableHead>Last Modified</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {datasets.map((dataset) => (
                    <TableRow key={dataset.id}>
                      <TableCell className="font-medium text-foreground">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                            <FileSpreadsheet className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{dataset.name}</p>
                            <p className="text-[11px] text-muted-foreground">
                              {dataset.fileSizeLabel}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono text-[11px]">
                          {dataset.fileType}
                        </Badge>
                      </TableCell>
                      <TableCell className="tabular-nums font-medium">
                        {formatNumber(dataset.rows)}
                      </TableCell>
                      <TableCell className="tabular-nums text-muted-foreground">
                        {dataset.columns}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {dataset.lastModified}
                      </TableCell>
                      <TableCell>
                        <Badge variant="success">
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                            aria-hidden="true"
                          />
                          {dataset.status === 'Simulated Upload' ? 'Ready' : dataset.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenDataset(dataset.id)}
                        >
                          Open
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Jump directly into core InsightAgent workflows.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-3">
            <button
              type="button"
              onClick={() => navigate('/upload')}
              className="group flex w-full items-start gap-3.5 rounded-xl border border-border/90 bg-muted/20 p-4 text-left transition-all duration-150 hover:border-indigo-300 hover:bg-indigo-50/45 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-950/70 dark:text-indigo-400">
                <UploadCloud className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">
                  Upload New Dataset
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Parse and profile CSV, XLS, or XLSX files in the browser.
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/ask')}
              className="group flex w-full items-start gap-3.5 rounded-xl border border-border/90 bg-muted/20 p-4 text-left transition-all duration-150 hover:border-teal-300 hover:bg-teal-50/45 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40 dark:hover:border-teal-700 dark:hover:bg-teal-950/25"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-600 group-hover:text-white dark:bg-teal-950/70 dark:text-teal-400">
                <MessageSquareText className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">
                  Ask a Question
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Query {activeDataset.name} for totals, averages, and rankings.
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-600 dark:group-hover:text-teal-400" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/insights')}
              className="group flex w-full items-start gap-3.5 rounded-xl border border-border/90 bg-muted/20 p-4 text-left transition-all duration-150 hover:border-indigo-300 hover:bg-indigo-50/45 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-950/70 dark:text-indigo-400">
                <BarChart3 className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">
                  Explore Insights
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  View interactive charts and insights from your active dataset.
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

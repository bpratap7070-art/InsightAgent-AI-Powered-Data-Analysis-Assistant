import { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  Play,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Select } from '@/components/ui/select'
import { useAppContext } from '@/context/AppContext'
import { cn } from '@/lib/utils'
import type { TraceStep, TraceStepStatus } from '@/types'

function StatusIcon({ status }: { status: TraceStepStatus }) {
  if (status === 'Completed') {
    return <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
  }
  if (status === 'In Progress') {
    return <Loader2 className="h-4 w-4 animate-spin text-indigo-600 dark:text-indigo-400" />
  }
  return <Clock className="h-4 w-4 text-muted-foreground" />
}

function StatusBadge({ status }: { status: TraceStepStatus }) {
  if (status === 'Completed') return <Badge variant="success">Completed</Badge>
  if (status === 'In Progress') return <Badge variant="default">In Progress</Badge>
  return <Badge variant="secondary">Pending</Badge>
}

export function AnalysisTrace() {
  const { activeDataset, traceRuns } = useAppContext()

  const datasetMatchingRun = useMemo(
    () => traceRuns.find((run) => run.datasetName === activeDataset.name) ?? traceRuns[0],
    [traceRuns, activeDataset.name],
  )

  const [selectedRunId, setSelectedRunId] = useState(datasetMatchingRun.id)
  const [steps, setSteps] = useState<TraceStep[]>(datasetMatchingRun.steps)
  const [isReplaying, setIsReplaying] = useState(false)
  const [collapsedSteps, setCollapsedSteps] = useState<Record<string, boolean>>({})

  useEffect(() => {
    setSelectedRunId(datasetMatchingRun.id)
  }, [datasetMatchingRun.id])

  const selectedRun =
    traceRuns.find((run) => run.id === selectedRunId) ?? datasetMatchingRun

  useEffect(() => {
    setIsReplaying(false)
    setSteps(selectedRun.steps)
    setCollapsedSteps({})
  }, [selectedRun])

  useEffect(() => {
    if (!isReplaying) return

    let currentIndex = 0
    setSteps(
      selectedRun.steps.map((step, idx) => ({
        ...step,
        status: idx === 0 ? 'In Progress' : 'Pending',
      })),
    )

    const timer = window.setInterval(() => {
      currentIndex += 1
      setSteps(
        selectedRun.steps.map((step, idx) => {
          if (idx < currentIndex) return { ...step, status: 'Completed' }
          if (idx === currentIndex) return { ...step, status: 'In Progress' }
          return { ...step, status: 'Pending' }
        }),
      )

      if (currentIndex >= selectedRun.steps.length) {
        window.clearInterval(timer)
        setIsReplaying(false)
      }
    }, 450)

    return () => window.clearInterval(timer)
  }, [isReplaying, selectedRun])

  const completedCount = steps.filter((s) => s.status === 'Completed').length
  const progressPercent = Math.round((completedCount / steps.length) * 100)

  const toggleStepDetails = (stepId: string) => {
    setCollapsedSteps((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Analysis Trace
          </h2>
          <p className="text-sm text-muted-foreground">
            Step-by-step transparency into dataset parsing, schema validation, and computation runs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="default"
            disabled={isReplaying}
            onClick={() => setIsReplaying(true)}
          >
            <Play className="h-3.5 w-3.5" />
            {isReplaying ? 'Replaying...' : 'Replay Trace'}
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Analysis Trace Run ({selectedRun.datasetName})
              </p>
              <p className="mt-0.5 truncate font-display text-sm font-semibold text-foreground">
                {selectedRun.queryLabel}
              </p>
            </div>
            <Select
              aria-label="Select analysis trace run"
              value={selectedRun.id}
              onChange={(e) => setSelectedRunId(e.target.value)}
              className="w-full sm:w-80"
            >
              {traceRuns.map((run) => (
                <option key={run.id} value={run.id}>
                  [{run.datasetName}] {run.queryLabel}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5 border-t border-border/70 pt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">
                Pipeline Completion ({completedCount} of {steps.length} nodes completed)
              </span>
              <span className="font-mono font-semibold tabular-nums text-foreground">
                {progressPercent}%
              </span>
            </div>
            <Progress value={progressPercent} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="border-b border-border/60 pb-4">
            <CardTitle>Execution Pipeline Timeline</CardTitle>
            <CardDescription>
              Click any step header to collapse or expand detailed trace metadata.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <ol className="space-y-3">
              {steps.map((step, index) => {
                const isLast = index === steps.length - 1
                const isCollapsed = Boolean(collapsedSteps[step.id])

                return (
                  <li key={step.id} className="relative flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 bg-card shadow-sm transition-colors',
                          step.status === 'Completed' &&
                            'border-emerald-300 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/30',
                          step.status === 'In Progress' &&
                            'border-indigo-500 bg-indigo-50/70 ring-4 ring-indigo-500/15 dark:border-indigo-500 dark:bg-indigo-950/50',
                          step.status === 'Pending' && 'border-border bg-muted/40',
                        )}
                      >
                        <StatusIcon status={step.status} />
                      </div>
                      {!isLast && (
                        <div
                          className={cn(
                            'mt-1 h-full w-0.5 rounded-full',
                            step.status === 'Completed'
                              ? 'bg-emerald-300/70 dark:bg-emerald-800/70'
                              : 'bg-border',
                          )}
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="flex-1 pb-3">
                      <div
                        className={cn(
                          'rounded-xl border transition-all duration-150',
                          step.status === 'In Progress'
                            ? 'border-indigo-300 bg-indigo-50/30 shadow-sm dark:border-indigo-700/80 dark:bg-indigo-950/20'
                            : 'border-border/90 bg-muted/20 hover:bg-muted/35',
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => toggleStepDetails(step.id)}
                          aria-expanded={!isCollapsed}
                          className="flex w-full items-center justify-between gap-3 p-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 rounded-xl"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="rounded-md bg-background px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground border border-border/70">
                              0{step.order}
                            </span>
                            <h4 className="truncate font-display text-sm font-semibold text-foreground">
                              {step.name}
                            </h4>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <StatusBadge status={step.status} />
                            {isCollapsed ? (
                              <ChevronDown className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <ChevronUp className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                        </button>

                        {!isCollapsed && (
                          <div className="border-t border-border/60 px-3.5 pb-3.5 pt-2.5">
                            <p className="text-xs leading-relaxed text-muted-foreground">
                              {step.description}
                            </p>

                            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-card/80 px-2.5 py-2 text-[11px] text-muted-foreground border border-border/60">
                              <span className="text-foreground/90">{step.detailNote}</span>
                              <span className="font-mono tabular-nums">
                                {step.timestamp} • {step.duration}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </CardContent>
        </Card>

        <Card className="h-fit lg:sticky lg:top-24">
          <CardHeader className="border-b border-border/60 pb-4">
            <CardTitle>Analysis Details</CardTitle>
            <CardDescription>
              Metadata and operations recorded for this analysis run.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 pt-5 text-sm">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Dataset Used
              </p>
              <p className="mt-1 font-display font-semibold text-foreground">
                {selectedRun.datasetName}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Columns Analyzed
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedRun.columnsAnalyzed.map((col) => (
                  <Badge key={col} variant="outline" className="font-mono text-[11px]">
                    {col}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Operations Performed
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                {selectedRun.operationsPerformed.map((op) => (
                  <li key={op} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" aria-hidden="true" />
                    <span className="leading-relaxed">{op}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-teal-200/80 bg-teal-50/50 p-3.5 dark:border-teal-900/70 dark:bg-teal-950/25">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                Result Summary
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-foreground">
                {selectedRun.resultSummary}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

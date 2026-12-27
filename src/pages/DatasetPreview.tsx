import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Columns3,
  CopyCheck,
  FileSpreadsheet,
  Rows3,
  Search,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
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
import type { DatasetColumnMeta } from '@/types'
import { getDatasetRows } from '@/utils/analyticsEngine'
import { formatCurrency, formatNumber } from '@/utils/formatters'

function getTypeBadgeVariant(
  dataType: DatasetColumnMeta['dataType'],
): 'default' | 'teal' | 'secondary' | 'outline' {
  if (dataType === 'currency') return 'teal'
  if (dataType === 'integer' || dataType === 'number') return 'default'
  if (dataType === 'date') return 'outline'
  return 'secondary'
}

export function DatasetPreview() {
  const { activeDataset, settings } = useAppContext()
  const [searchQuery, setSearchQuery] = useState('')
  const [pageSize, setPageSize] = useState(settings.defaultRowsPerPage)
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    setCurrentPage(1)
  }, [activeDataset.id, searchQuery, pageSize])

  const columns = useMemo(
    () => activeDataset.columnMeta.map((col) => col.name),
    [activeDataset],
  )

  const allRows = useMemo(() => getDatasetRows(activeDataset), [activeDataset])

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return allRows
    return allRows.filter((row) =>
      columns.some((col) => String(row[col] ?? '').toLowerCase().includes(query)),
    )
  }, [allRows, columns, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filteredRows.slice(start, start + pageSize)
  }, [filteredRows, safePage, pageSize])

  const formatCellValue = (columnName: string, value: string | number | undefined) => {
    if (value === undefined || value === '') return '—'
    const meta = activeDataset.columnMeta.find((c) => c.name === columnName)
    if (meta?.dataType === 'currency' && typeof value === 'number') {
      return formatCurrency(value)
    }
    return String(value)
  }

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-border/90 bg-gradient-to-r from-indigo-50/65 via-card to-teal-50/40 dark:from-indigo-950/30 dark:via-card dark:to-teal-950/20">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white shadow-sm">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-bold tracking-tight text-foreground">
                  {activeDataset.name}
                </h2>
                <Badge variant="outline" className="font-mono text-[11px]">
                  {activeDataset.fileType}
                </Badge>
                <Badge variant="success">
                  {activeDataset.status === 'Simulated Upload' ? 'Ready' : activeDataset.status}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {activeDataset.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground shrink-0">
            <span className="rounded-lg border border-border bg-card/80 px-2.5 py-1.5">
              Size: <strong className="font-medium text-foreground">{activeDataset.fileSizeLabel}</strong>
            </span>
            <span className="rounded-lg border border-border bg-card/80 px-2.5 py-1.5">
              Modified:{' '}
              <strong className="font-mono font-medium text-foreground">
                {activeDataset.lastModified}
              </strong>
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Rows
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Rows3 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold tabular-nums text-foreground">
              {formatNumber(activeDataset.rows)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Showing {allRows.length} loaded rows
            </p>
          </CardContent>
        </Card>

        <Card className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Columns
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400">
              <Columns3 className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold tabular-nums text-foreground">
              {activeDataset.columns}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Schema fields detected</p>
          </CardContent>
        </Card>

        <Card className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Missing Values
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold tabular-nums text-foreground">
              {activeDataset.missingValuesTotal}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Detected across dataset</p>
          </CardContent>
        </Card>

        <Card className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Duplicate Rows
            </CardTitle>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <CopyCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-display text-2xl font-bold tabular-nums text-foreground">
              {activeDataset.duplicateRows}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Detected across dataset</p>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col gap-3 border-b border-border/60 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Data Preview Table</CardTitle>
            <CardDescription>
              Search across any column or paginate through dataset records.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search rows..."
                className="pl-8 pr-8"
                aria-label="Search dataset rows"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-2 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <Select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="w-28"
            >
              <option value={5}>5 / page</option>
              <option value={8}>8 / page</option>
              <option value={10}>10 / page</option>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {paginatedRows.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-foreground">
                No rows match &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try another keyword or clear the search filter.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setSearchQuery('')}
              >
                Clear Search
              </Button>
            </div>
          ) : (
            <Table containerClassName="max-h-[430px] overflow-auto">
              <TableHeader className="sticky top-0 z-10 bg-muted/95">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-12 font-mono">#</TableHead>
                  {columns.map((col) => {
                    const colMeta = activeDataset.columnMeta.find((c) => c.name === col)
                    return (
                      <TableHead key={col}>
                        <div className="flex items-center gap-1.5">
                          <span>{col}</span>
                          {colMeta && (
                            <span className="rounded bg-background/80 px-1.5 py-0.5 font-mono text-[9px] font-medium lowercase text-muted-foreground">
                              {colMeta.dataType}
                            </span>
                          )}
                        </div>
                      </TableHead>
                    )
                  })}
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedRows.map((row, index) => {
                  const rowNum = (safePage - 1) * pageSize + index + 1
                  return (
                    <TableRow key={rowNum}>
                      <TableCell className="font-mono text-xs tabular-nums text-muted-foreground">
                        {rowNum}
                      </TableCell>
                      {columns.map((col) => {
                        const meta = activeDataset.columnMeta.find((c) => c.name === col)
                        const isNumeric =
                          meta?.dataType === 'currency' ||
                          meta?.dataType === 'integer' ||
                          meta?.dataType === 'number'
                        return (
                          <TableCell
                            key={col}
                            className={cn(
                              isNumeric && 'font-mono text-xs tabular-nums font-medium',
                              meta?.dataType === 'date' && 'font-mono text-xs text-muted-foreground',
                            )}
                          >
                            {formatCellValue(col, row[col])}
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}

          <div className="flex flex-col items-center justify-between gap-3 border-t border-border bg-muted/20 px-5 py-3.5 sm:flex-row">
            <p className="text-xs tabular-nums text-muted-foreground">
              Showing{' '}
              <span className="font-semibold text-foreground">
                {filteredRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1}
              </span>
              –
              <span className="font-semibold text-foreground">
                {Math.min(safePage * pageSize, filteredRows.length)}
              </span>{' '}
              of <span className="font-semibold text-foreground">{filteredRows.length}</span>{' '}
              rows
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="px-2 text-xs font-medium tabular-nums text-muted-foreground">
                Page {safePage} of {totalPages}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle>Column Information</CardTitle>
          <CardDescription>
            Schema profile showing detected data types, missing values, and cardinality.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Column Name</TableHead>
                <TableHead>Data Type</TableHead>
                <TableHead>Missing Values</TableHead>
                <TableHead>Unique Values</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeDataset.columnMeta.map((col) => (
                <TableRow key={col.name}>
                  <TableCell className="font-mono text-xs font-semibold text-foreground">
                    {col.name}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getTypeBadgeVariant(col.dataType)} className="font-mono text-[11px]">
                      {col.dataType}
                    </Badge>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {col.missingValues > 0 ? (
                      <Badge variant="warning">{col.missingValues}</Badge>
                    ) : (
                      <span className="text-muted-foreground">0</span>
                    )}
                  </TableCell>
                  <TableCell className="tabular-nums font-medium">
                    {formatNumber(col.uniqueValues)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

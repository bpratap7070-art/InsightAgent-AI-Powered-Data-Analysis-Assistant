import { useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileSpreadsheet,
  FolderOpen,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { useAppContext } from '@/context/AppContext'
import { cn } from '@/lib/utils'
import { simulateUploadDataset } from '@/services/datasetService'
import type { DatasetSummary } from '@/types'
import { formatFileSize, formatNumber, getFileExtension } from '@/utils/formatters'

const ALLOWED_EXTENSIONS = ['CSV', 'XLS', 'XLSX']
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024 // 25 MB

export function UploadDataset() {
  const navigate = useNavigate()
  const { addDataset } = useAppContext()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [uploadedDataset, setUploadedDataset] = useState<DatasetSummary | null>(null)

  const validateAndSelectFile = (file: File) => {
    setErrorMessage(null)
    setUploadedDataset(null)
    setProgress(0)

    const ext = getFileExtension(file.name)
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setSelectedFile(null)
      setErrorMessage(
        `Unsupported file format ".${ext || 'unknown'}". Please select a CSV, XLS, or XLSX file.`,
      )
      return
    }

    if (file.size === 0) {
      setSelectedFile(null)
      setErrorMessage('The selected file is empty (0 bytes). Please choose a valid dataset file.')
      return
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setSelectedFile(null)
      setErrorMessage(
        `File size (${formatFileSize(file.size)}) exceeds the 25 MB maximum limit.`,
      )
      return
    }

    setSelectedFile(file)
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      validateAndSelectFile(file)
    }
  }

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    setDragActive(false)
    const file = event.dataTransfer.files?.[0]
    if (file) {
      validateAndSelectFile(file)
    }
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    setErrorMessage(null)
    setProgress(0)
    setUploadedDataset(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || uploading) return
    setUploading(true)
    setErrorMessage(null)
    setProgress(10)

    try {
      const created = await simulateUploadDataset(selectedFile, (pct) => setProgress(pct))
      addDataset(created)
      setUploadedDataset(created)
    } catch (err) {
      setProgress(0)
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to parse the selected file. Please verify the file contents and try again.'
      setErrorMessage(message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Upload a Dataset
          </h2>
          <p className="text-sm text-muted-foreground">
            Select a CSV or Excel file to parse its contents in your browser for preview, Q&amp;A, and charts.
          </p>
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border/60 bg-muted/20">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Dataset File Selection</CardTitle>
              <CardDescription>
                Supported formats: CSV, XLS, and XLSX. Maximum recommended file size: 25 MB.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {ALLOWED_EXTENSIONS.map((ext) => (
                <Badge key={ext} variant="outline" className="font-mono text-[11px]">
                  .{ext.toLowerCase()}
                </Badge>
              ))}
              <Badge variant="secondary" className="text-[11px]">
                Max 25 MB
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-6">
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragActive(true)
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={cn(
              'group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all duration-200',
              dragActive
                ? 'scale-[1.01] border-indigo-500 bg-gradient-to-br from-indigo-50/80 via-card to-teal-50/50 shadow-elevated dark:from-indigo-950/40 dark:via-card dark:to-teal-950/25'
                : 'border-border bg-gradient-to-b from-muted/30 to-muted/10 hover:border-indigo-400/70 hover:bg-indigo-50/25 dark:hover:bg-indigo-950/15',
            )}
          >
            <div
              className={cn(
                'mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-200/70 bg-indigo-50/90 text-indigo-600 shadow-sm transition-transform duration-200 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-400',
                dragActive ? 'scale-110' : 'group-hover:scale-105',
              )}
            >
              <UploadCloud className="h-7 w-7" />
            </div>

            <p className="font-display text-base font-semibold text-foreground">
              {dragActive
                ? 'Release to select your dataset'
                : 'Drag and drop your dataset file here'}
            </p>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground">
              Accepts <span className="font-semibold text-foreground">.csv</span>,{' '}
              <span className="font-semibold text-foreground">.xls</span>, or{' '}
              <span className="font-semibold text-foreground">.xlsx</span> spreadsheets up to{' '}
              <span className="font-semibold text-foreground">25 MB</span>.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xls,.xlsx"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Browse dataset files"
            />

            <Button
              type="button"
              variant="outline"
              className="mt-5"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              <FolderOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Browse Files
            </Button>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/90 p-4 text-sm text-red-700 dark:border-red-900/80 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">File validation failed</p>
                <p className="mt-0.5 text-xs leading-relaxed opacity-90">{errorMessage}</p>
              </div>
            </div>
          )}

          {selectedFile && (
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3.5 transition-all">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs tabular-nums text-muted-foreground">
                      {formatFileSize(selectedFile.size)} •{' '}
                      {getFileExtension(selectedFile.name)} format validated
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="success">Valid Format</Badge>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={handleRemoveFile}
                    disabled={uploading}
                    aria-label="Remove selected file"
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                    Remove
                  </Button>
                </div>
              </div>

              {(uploading || progress > 0) && (
                <div className="space-y-1.5 rounded-lg border border-border/70 bg-card/70 p-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {uploading
                        ? 'Parsing file contents & profiling columns...'
                        : 'File parsed and profiled'}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-foreground">
                      {progress}%
                    </span>
                  </div>
                  <Progress value={progress} />
                </div>
              )}
            </div>
          )}

          {uploadedDataset && (
            <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50/60 p-4 text-emerald-900 dark:border-emerald-900/80 dark:from-emerald-950/40 dark:to-teal-950/30 dark:text-emerald-200 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div className="text-sm">
                  <p className="font-semibold">
                    {uploadedDataset.name} parsed and added to workspace
                  </p>
                  <p className="mt-0.5 text-xs opacity-90">
                    Extracted {formatNumber(uploadedDataset.rows)} rows and {uploadedDataset.columns} columns. All pages are now analyzing this dataset.
                  </p>
                </div>
              </div>
              <Button size="sm" onClick={() => navigate('/preview')}>
                Go to Dataset Preview
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-4">
            <p className="text-xs text-muted-foreground">
              Supports CSV, XLS, and XLSX datasets up to 25 MB.
            </p>
            <Button
              type="button"
              size="lg"
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
            >
              <UploadCloud className="h-4 w-4" />
              {uploading ? 'Processing...' : 'Upload Dataset'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="bg-card/70">
          <CardContent className="flex items-start gap-3 p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">1. Format &amp; Size Check</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Validates CSV, XLS, and XLSX extensions and ensures files are under 25 MB.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/70">
          <CardContent className="flex items-start gap-3 p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400">
              <FileCheck2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">2. Browser Parsing &amp; Profiling</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Reads actual rows, infers column types, and detects missing or duplicate values.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/70">
          <CardContent className="flex items-start gap-3 p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <ArrowRight className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">3. Ready to Explore</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Inspect columns in Dataset Preview, visualize charts, or ask questions in natural language.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

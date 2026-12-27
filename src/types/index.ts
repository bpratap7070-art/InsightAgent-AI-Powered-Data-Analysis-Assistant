export type DatasetFileType = 'CSV' | 'XLSX' | 'XLS'

export type DatasetStatus = 'Ready' | 'Sample Data' | 'Simulated Upload'

export interface DatasetColumnMeta {
  name: string
  dataType: 'string' | 'number' | 'integer' | 'currency' | 'date'
  missingValues: number
  uniqueValues: number
}

export type DatasetRow = Record<string, string | number>

export interface DatasetSummary {
  id: string
  name: string
  fileType: DatasetFileType
  rows: number
  columns: number
  lastModified: string
  status: DatasetStatus
  description: string
  fileSizeLabel: string
  missingValuesTotal: number
  duplicateRows: number
  isSample: boolean
  columnMeta: DatasetColumnMeta[]
  previewRows: DatasetRow[]
  data?: DatasetRow[]
}

export interface DashboardMetric {
  id: string
  label: string
  value: string
  helperText: string
  trend: string
}

export interface ChatResponsePayload {
  directAnswer: string
  explanation: string
  metrics: { label: string; value: string }[]
  followUpQuestions: string[]
  unsupported?: boolean
  traceRun?: AnalysisTraceRun
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content?: string
  structured?: ChatResponsePayload
  timestamp: string
  datasetName: string
  isDemo?: boolean
}

export interface SalesAnalyticsRecord {
  orderId: string
  product: string
  category: 'Electronics' | 'Office Supplies' | 'Furniture' | 'Software'
  quantity: number
  price: number
  revenue: number
  region: 'North' | 'South' | 'East' | 'West'
  orderDate: string // YYYY-MM-DD
  monthLabel: string
}

export interface GeneratedInsight {
  id: string
  title: string
  description: string
  metricLabel: string
  metricValue: string
  iconName: 'trending-up' | 'award' | 'map-pin' | 'package'
}

export type TraceStepStatus = 'Completed' | 'In Progress' | 'Pending'

export interface TraceStep {
  id: string
  order: number
  name: string
  description: string
  status: TraceStepStatus
  duration: string
  timestamp: string
  detailNote: string
}

export interface AnalysisTraceRun {
  id: string
  queryLabel: string
  datasetName: string
  columnsAnalyzed: string[]
  operationsPerformed: string[]
  resultSummary: string
  steps: TraceStep[]
}

export interface AppSettings {
  userName: string
  userRole: string
  userEmail: string
  defaultRowsPerPage: number
  showDemoBadges: boolean
  autoHighlightFollowUps: boolean
  theme: 'light' | 'dark'
}

export interface NotificationItem {
  id: string
  title: string
  description: string
  timeLabel: string
  unread: boolean
}

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { INITIAL_DATASETS, INITIAL_NOTIFICATIONS } from '@/data/mockDatasets'
import type {
  AnalysisTraceRun,
  AppSettings,
  ChatMessage,
  DatasetSummary,
  NotificationItem,
} from '@/types'
import { buildDatasetProfileTrace } from '@/utils/analyticsEngine'
import { formatNumber } from '@/utils/formatters'

interface AppContextValue {
  datasets: DatasetSummary[]
  activeDatasetId: string
  activeDataset: DatasetSummary
  setActiveDatasetId: (id: string) => void
  addDataset: (dataset: DatasetSummary) => void
  chatMessages: ChatMessage[]
  addChatMessage: (message: ChatMessage) => void
  clearChatMessages: () => void
  questionsAskedCount: number
  incrementQuestionsCount: () => void
  traceRuns: AnalysisTraceRun[]
  addTraceRun: (trace: AnalysisTraceRun) => void
  notifications: NotificationItem[]
  markAllNotificationsRead: () => void
  settings: AppSettings
  updateSettings: (partial: Partial<AppSettings>) => void
}

const DEFAULT_SETTINGS: AppSettings = {
  userName: 'Workspace User',
  userRole: 'Data Analyst',
  userEmail: 'user@insightagent.ai',
  defaultRowsPerPage: 8,
  showDemoBadges: false,
  autoHighlightFollowUps: true,
  theme: 'light',
}

function buildDatasetGreetingMessage(dataset: DatasetSummary): ChatMessage {
  const colNames = dataset.columnMeta.map((c) => c.name).join(', ')
  return {
    id: `msg-welcome-${dataset.id}`,
    role: 'assistant',
    datasetName: dataset.name,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    structured: {
      directAnswer: `Ready to analyze ${dataset.name}. Ask a question using any of its ${dataset.columns} columns.`,
      explanation: `Available columns: ${colNames}. Supported calculations include totals, averages, min/max, counts, comparisons, filtering, and group rankings.`,
      metrics: [
        { label: 'Active Dataset', value: dataset.name },
        { label: 'Rows', value: formatNumber(dataset.rows) },
        { label: 'Columns', value: String(dataset.columns) },
      ],
      followUpQuestions: [],
    },
  }
}

const AppContext = createContext<AppContextValue | undefined>(undefined)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [datasets, setDatasets] = useState<DatasetSummary[]>(INITIAL_DATASETS)
  const [activeDatasetId, setActiveDatasetId] = useState<string>(INITIAL_DATASETS[0].id)
  const [chatByDataset, setChatByDataset] = useState<Record<string, ChatMessage[]>>(() => ({
    [INITIAL_DATASETS[0].id]: [buildDatasetGreetingMessage(INITIAL_DATASETS[0])],
  }))
  const [questionsAskedCount, setQuestionsAskedCount] = useState<number>(0)
  const [traceRuns, setTraceRuns] = useState<AnalysisTraceRun[]>(() =>
    INITIAL_DATASETS.map((ds) => buildDatasetProfileTrace(ds)),
  )
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS)
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)

  useEffect(() => {
    const root = document.documentElement
    if (settings.theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [settings.theme])

  const activeDataset = useMemo(
    () => datasets.find((d) => d.id === activeDatasetId) ?? datasets[0],
    [datasets, activeDatasetId],
  )

  const chatMessages = useMemo(
    () =>
      chatByDataset[activeDataset.id] ?? [buildDatasetGreetingMessage(activeDataset)],
    [chatByDataset, activeDataset],
  )

  const addDataset = (dataset: DatasetSummary) => {
    setDatasets((prev) => [dataset, ...prev])
    setActiveDatasetId(dataset.id)
    setChatByDataset((prev) => ({
      ...prev,
      [dataset.id]: [buildDatasetGreetingMessage(dataset)],
    }))
    setTraceRuns((prev) => [buildDatasetProfileTrace(dataset), ...prev])
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: 'Dataset parsed & ready',
        description: `${dataset.name} (${formatNumber(dataset.rows)} rows, ${dataset.columns} columns) is now active.`,
        timeLabel: 'Just now',
        unread: true,
      },
      ...prev,
    ])
  }

  const addChatMessage = (message: ChatMessage) => {
    setChatByDataset((prev) => {
      const existing = prev[activeDataset.id] ?? [buildDatasetGreetingMessage(activeDataset)]
      return {
        ...prev,
        [activeDataset.id]: [...existing, message],
      }
    })
  }

  const clearChatMessages = () => {
    setChatByDataset((prev) => ({
      ...prev,
      [activeDataset.id]: [buildDatasetGreetingMessage(activeDataset)],
    }))
  }

  const incrementQuestionsCount = () => {
    setQuestionsAskedCount((prev) => prev + 1)
  }

  const addTraceRun = (trace: AnalysisTraceRun) => {
    setTraceRuns((prev) => [trace, ...prev])
  }

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }))
  }

  const value: AppContextValue = {
    datasets,
    activeDatasetId,
    activeDataset,
    setActiveDatasetId,
    addDataset,
    chatMessages,
    addChatMessage,
    clearChatMessages,
    questionsAskedCount,
    incrementQuestionsCount,
    traceRuns,
    addTraceRun,
    notifications,
    markAllNotificationsRead,
    settings,
    updateSettings,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) {
    throw new Error('useAppContext must be used within an AppProvider')
  }
  return ctx
}

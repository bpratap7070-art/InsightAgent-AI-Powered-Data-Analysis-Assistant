import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import { AppProvider } from '@/context/AppContext'
import { AnalysisTrace } from '@/pages/AnalysisTrace'
import { AskQuestions } from '@/pages/AskQuestions'
import { Dashboard } from '@/pages/Dashboard'
import { DatasetPreview } from '@/pages/DatasetPreview'
import { InsightsCharts } from '@/pages/InsightsCharts'
import { Settings } from '@/pages/Settings'
import { UploadDataset } from '@/pages/UploadDataset'

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="upload" element={<UploadDataset />} />
            <Route path="preview" element={<DatasetPreview />} />
            <Route path="ask" element={<AskQuestions />} />
            <Route path="insights" element={<InsightsCharts />} />
            <Route path="trace" element={<AnalysisTrace />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}

export default App

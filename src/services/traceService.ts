import { MOCK_TRACE_RUNS } from '@/data/mockTraces'
import { simulateDelay } from '@/services/apiClient'
import type { AnalysisTraceRun } from '@/types'

/**
 * Fetch simulated LangGraph execution traces.
 * Future FastAPI + LangGraph replacement: GET /api/v1/traces
 */
export async function fetchAnalysisTraces(): Promise<AnalysisTraceRun[]> {
  await simulateDelay(120)
  return MOCK_TRACE_RUNS
}

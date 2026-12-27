import { simulateDelay } from '@/services/apiClient'
import type { ChatResponsePayload, DatasetSummary } from '@/types'
import { executeDatasetQuestion } from '@/utils/queryEngine'

/**
 * Analyze a natural-language question against the active dataset's actual rows and schema.
 * Future FastAPI + LangGraph replacement: POST /api/v1/chat/ask
 */
export async function sendQuestion(
  question: string,
  dataset: DatasetSummary,
): Promise<ChatResponsePayload> {
  await simulateDelay(220)
  return executeDatasetQuestion(question, dataset)
}

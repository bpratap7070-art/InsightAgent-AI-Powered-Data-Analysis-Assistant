import { INITIAL_DATASETS } from '@/data/mockDatasets'
import { simulateDelay } from '@/services/apiClient'
import type { DatasetSummary } from '@/types'
import { parseDatasetFile } from '@/utils/datasetParser'

/**
 * Retrieve available datasets.
 * Future FastAPI replacement: GET /api/v1/datasets
 */
export async function fetchDatasets(): Promise<DatasetSummary[]> {
  await simulateDelay(50)
  return INITIAL_DATASETS
}

/**
 * Retrieve a single dataset summary and rows by ID.
 * Future FastAPI replacement: GET /api/v1/datasets/{datasetId}
 */
export async function fetchDatasetById(datasetId: string): Promise<DatasetSummary | undefined> {
  await simulateDelay(50)
  return INITIAL_DATASETS.find((dataset) => dataset.id === datasetId)
}

/**
 * Parse and profile an uploaded CSV, XLS, or XLSX file in the browser.
 * Future FastAPI replacement: POST /api/v1/datasets/upload (multipart/form-data)
 */
export async function simulateUploadDataset(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<DatasetSummary> {
  const { dataset } = await parseDatasetFile(file, onProgress)
  return dataset
}

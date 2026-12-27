import { BASE_SAMPLE_INSIGHTS, SALES_ANALYTICS_RECORDS } from '@/data/mockAnalytics'
import { simulateDelay } from '@/services/apiClient'
import type { GeneratedInsight, SalesAnalyticsRecord } from '@/types'

export interface AnalyticsFilterParams {
  dateRange: 'all' | 'q1' | 'q2'
  region: string
  category: string
}

/**
 * Fetch sales records filtered by date range, region, and category.
 * Future FastAPI + Pandas replacement: GET /api/v1/analytics/sales
 */
export async function fetchSalesAnalytics(
  filters: AnalyticsFilterParams,
): Promise<SalesAnalyticsRecord[]> {
  await simulateDelay(100)
  return filterSalesRecords(SALES_ANALYTICS_RECORDS, filters)
}

/** Pure helper for synchronous client-side filtering of sample analytics data. */
export function filterSalesRecords(
  records: SalesAnalyticsRecord[],
  filters: AnalyticsFilterParams,
): SalesAnalyticsRecord[] {
  return records.filter((record) => {
    if (filters.dateRange === 'q1' && record.orderDate > '2026-03-31') {
      return false
    }
    if (filters.dateRange === 'q2' && record.orderDate < '2026-04-01') {
      return false
    }
    if (filters.region !== 'All' && record.region !== filters.region) {
      return false
    }
    if (filters.category !== 'All' && record.category !== filters.category) {
      return false
    }
    return true
  })
}

/**
 * Fetch generated automated insights.
 * Future FastAPI + LangGraph replacement: GET /api/v1/analytics/insights
 */
export async function fetchInsights(): Promise<GeneratedInsight[]> {
  await simulateDelay(120)
  return BASE_SAMPLE_INSIGHTS
}

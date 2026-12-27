/**
 * Base API client configuration for future FastAPI integration.
 * During Phase 1 (Frontend-Only), service modules return local mock data
 * instead of issuing network requests.
 */
export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1',
  mode: 'mock' as 'mock' | 'fastapi',
}

/** Simulate async network round-trip latency for realistic UI states. */
export function simulateDelay(ms = 450): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

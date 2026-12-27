/** Format a numeric amount as USD currency without decimal clutter when whole. */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value)
}

/** Format an integer count with thousands separators. */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}

/** Format byte count into human-readable KB or MB units. */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  return `${(kb / 1024).toFixed(2)} MB`
}

/** Extract uppercase file extension (without dot) from a file name. */
export function getFileExtension(fileName: string): string {
  const parts = fileName.trim().split('.')
  if (parts.length < 2) return ''
  return parts[parts.length - 1].toUpperCase()
}

/** Formats a count the way Instagram does: 1234 → "1,234", 12345 → "12.3k". */
export function formatCount(n: number): string {
  if (n < 1000) return String(n)
  if (n < 10000) return n.toLocaleString('en-US')
  if (n < 1_000_000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`
  return `${(n / 1_000_000).toFixed(1)}m`
}

/** Compact relative time: "5m", "3h", "2d", "4w", else a date. */
export function timeAgo(iso: string): string {
  const then = Date.parse(iso.includes('T') ? iso : iso.replace(' ', 'T') + 'Z')
  const seconds = Math.max(1, Math.floor((Date.now() - then) / 1000))
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d`
  const weeks = Math.floor(days / 7)
  if (weeks < 5) return `${weeks}w`
  return new Date(then).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** Longer form used on the post detail page, e.g. "JULY 7, 2026". */
export function fullDate(iso: string): string {
  const then = Date.parse(iso.includes('T') ? iso : iso.replace(' ', 'T') + 'Z')
  return new Date(then)
    .toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    .toUpperCase()
}

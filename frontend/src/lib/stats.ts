export function countByStatus(apps: ReadonlyArray<{ status: string }>): { status: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const app of apps) counts.set(app.status, (counts.get(app.status) ?? 0) + 1)
  return [...counts].map(([status, count]) => ({ status, count }))
}

export function countByMonth(
  apps: ReadonlyArray<{ created_at?: string | null }>,
): { month: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const app of apps) {
    if (!app.created_at) continue
    const date = new Date(app.created_at)
    if (Number.isNaN(date.getTime())) continue
    const month = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
    counts.set(month, (counts.get(month) ?? 0) + 1)
  }
  return [...counts]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([month, count]) => ({ month, count }))
}

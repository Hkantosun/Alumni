import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { countByMonth, countByStatus } from '@/lib/stats'
import { applicationStatusLabel } from './common'

/** One hue (navy = --primary), values labelled directly, tooltip on hover/focus. */
const BAR = '#1b3a5c'
const GRID = '#d9cfbd'
const TEXT = '#56534d'

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('tr-TR', { month: 'short', year: '2-digit', timeZone: 'UTC' })
}

const tooltipProps = {
  cursor: { fill: 'rgba(27,58,92,0.08)' },
  contentStyle: { borderRadius: 8, border: '1px solid #d9cfbd', fontSize: 13 },
  formatter: (value: unknown) => [String(value), 'Başvuru'] as [string, string],
}

/** Screen-reader alternative to the chart. */
function DataAlt({ caption, head, rows }: { caption: string; head: string; rows: [string, number][] }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{head}</th>
          <th scope="col">Başvuru</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([k, v]) => (
          <tr key={k}>
            <th scope="row">{k}</th>
            <td>{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function StatusChart({ applications }: { applications: { status: string }[] }) {
  const rows = countByStatus(applications).map((r) => ({ label: applicationStatusLabel(r.status), count: r.count }))
  const animate = !prefersReducedMotion()
  const caption = 'Başvuru durum dağılımı'
  return (
    <figure aria-label={caption} className="m-0">
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={Math.max(140, rows.length * 44 + 40)}>
          <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 32, bottom: 20, left: 0 }} barCategoryGap={10}>
            <CartesianGrid horizontal={false} stroke={GRID} />
            <XAxis type="number" allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} axisLine={false} tickLine={false} label={{ value: 'Başvuru sayısı', position: 'insideBottom', offset: -12, fill: TEXT, fontSize: 12 }} />
            <YAxis type="category" dataKey="label" width={104} tick={{ fill: TEXT, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipProps} />
            <Bar dataKey="count" fill={BAR} radius={[0, 4, 4, 0]} barSize={18} isAnimationActive={animate}>
              <LabelList dataKey="count" position="right" fill="#1c1917" fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataAlt caption={caption} head="Durum" rows={rows.map((r) => [r.label, r.count])} />
    </figure>
  )
}

export function MonthChart({ applications }: { applications: { created_at: string }[] }) {
  const rows = countByMonth(applications).map((r) => ({ label: monthLabel(r.month), count: r.count }))
  const animate = !prefersReducedMotion()
  const caption = 'Aylık başvuru sayısı'
  return (
    <figure aria-label={caption} className="m-0">
      <div aria-hidden="true">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={rows} margin={{ top: 20, right: 8, bottom: 20, left: 0 }}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tick={{ fill: TEXT, fontSize: 12 }} axisLine={false} tickLine={false} label={{ value: 'Ay', position: 'insideBottom', offset: -12, fill: TEXT, fontSize: 12 }} />
            <YAxis allowDecimals={false} width={32} tick={{ fill: TEXT, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltipProps} />
            <Bar dataKey="count" fill={BAR} radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={animate}>
              <LabelList dataKey="count" position="top" fill="#1c1917" fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataAlt caption={caption} head="Ay" rows={rows.map((r) => [r.label, r.count])} />
    </figure>
  )
}

import { DataTable } from '@/components/DataTable'
import { StatCard } from '@/components/StatCard'
import { StateBlock } from '@/components/StateBlock'
import { StatusBadge, statusLabel } from '@/components/StatusBadge'
import { buttonVariants } from '@/components/ui/button'
import { getJson } from '@/lib/api'
import { countByStatus } from '@/lib/stats'
import type { AdminData, JobPosting } from '@/lib/types'
import { Layout, Panel, formatDate, useLoad } from './shared'

function StatusBars({ applications }: { applications: { status: string }[] }) {
  const rows = countByStatus(applications)
  const max = Math.max(1, ...rows.map((r) => r.count))
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">Henüz başvuru yok.</p>
  return (
    <ul className="space-y-3" aria-label="Başvuru durum dağılımı">
      {rows.map((r) => (
        <li key={r.status}>
          <div className="mb-1 flex justify-between text-sm">
            <span>{statusLabel(r.status)}</span>
            <span className="tabular-nums font-medium">{r.count}</span>
          </div>
          <div className="h-2 rounded-sm bg-muted" aria-hidden="true">
            <div className="h-2 rounded-sm bg-primary" style={{ width: `${(r.count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function AdminHome() {
  const { state, reload } = useLoad(() => getJson<AdminData>('/api/panel/admin'))

  if (state.status !== 'ready') {
    return (
      <StateBlock
        state={state.status}
        message={state.status === 'error' ? state.message : undefined}
        onRetry={() => void reload()}
      />
    )
  }
  const { users, jobPostings, applications } = state.data

  return (
    <Layout
      kpis={
        <>
          <StatCard label="Kullanıcı" value={users.length} />
          <StatCard label="İlan" value={jobPostings.length} />
          <StatCard label="Başvuru" value={applications.length} />
          <StatCard label="Bekleyen başvuru" value={applications.filter((a) => a.status === 'pending').length} />
        </>
      }
      main={
        <>
          <Panel title="Başvuru durum dağılımı">
            <StatusBars applications={applications} />
          </Panel>
          <Panel title="Son ilanlar">
            <DataTable<JobPosting>
              caption="Son ilanlar"
              rows={jobPostings.slice(0, 20)}
              searchKeys={['title', 'company']}
              getRowId={(r) => r.id}
              emptyText="Henüz ilan yok."
              columns={[
                { key: 'title', header: 'İlan' },
                { key: 'company', header: 'Şirket' },
                { key: 'postedBy', header: 'Paylaşan', render: (r) => r.postedBy ?? '-' },
                {
                  key: 'is_active',
                  header: 'Durum',
                  render: (r) => <StatusBadge status={r.is_active ? 'active' : 'inactive'} />,
                },
                { key: 'created_at', header: 'Tarih', render: (r) => formatDate(r.created_at) },
              ]}
            />
          </Panel>
        </>
      }
      side={
        <Panel title="Yönetici çalışma alanı">
          <p className="mb-3 text-sm text-muted-foreground">
            Kullanıcıları, bölümleri, duyuruları, ilanları ve başvuruları yönetmek için admin paneline geçin.
          </p>
          <a href="/admin" className={buttonVariants({ variant: 'primary' })}>
            Admin Paneline Git
          </a>
        </Panel>
      }
    />
  )
}

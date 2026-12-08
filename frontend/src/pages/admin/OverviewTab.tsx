import { lazy, Suspense } from 'react'
import { DataTable } from '@/components/DataTable'
import { StatCard } from '@/components/StatCard'
import { StateBlock } from '@/components/StateBlock'
import { StatusBadge } from '@/components/StatusBadge'
import { countByMonth } from '@/lib/stats'
import type { AdminData, JobPosting } from '@/lib/types'
import { Layout, Panel, formatDate } from '../dashboard/shared'

// recharts is large: load it only when the admin panel's overview is shown.
const StatusChart = lazy(() => import('./Charts').then((m) => ({ default: m.StatusChart })))
const MonthChart = lazy(() => import('./Charts').then((m) => ({ default: m.MonthChart })))

export function OverviewTab({ data }: { data: AdminData }) {
  const { users, departments, announcements, jobPostings, applications } = data
  const hasMonths = countByMonth(applications).length > 0
  const loading = <StateBlock state="loading" />
  return (
    <Layout
      kpis={
        <>
          <StatCard label="Kullanıcı" value={users.length} />
          <StatCard label="Bölüm" value={departments.length} hint={`${announcements.length} duyuru`} />
          <StatCard label="İlan" value={jobPostings.length} />
          <StatCard label="Başvuru" value={applications.length} hint={`${applications.filter((a) => a.status === 'pending').length} beklemede`} />
        </>
      }
      main={
        <>
          <div className="grid gap-4 xl:grid-cols-2">
            <Panel title="Başvuru durum dağılımı">
              {applications.length === 0 ? (
                <StateBlock state="empty" message="Henüz başvuru yok." />
              ) : (
                <Suspense fallback={loading}>
                  <StatusChart applications={applications} />
                </Suspense>
              )}
            </Panel>
            <Panel title="Aylık başvuru">
              {!hasMonths ? (
                <StateBlock state="empty" message="Henüz başvuru yok." />
              ) : (
                <Suspense fallback={loading}>
                  <MonthChart applications={applications} />
                </Suspense>
              )}
            </Panel>
          </div>
          <Panel title="Son ilanlar">
            <DataTable<JobPosting>
              caption="Son ilanlar"
              rows={jobPostings.slice(0, 5)}
              pageSize={5}
              getRowId={(j) => j.id}
              emptyText="Henüz ilan yok."
              columns={[
                { key: 'title', header: 'İlan' },
                { key: 'company', header: 'Şirket' },
                { key: 'is_active', header: 'Durum', render: (j) => <StatusBadge status={j.is_active ? 'active' : 'inactive'} /> },
                { key: 'created_at', header: 'Tarih', render: (j) => formatDate(j.created_at) },
              ]}
            />
          </Panel>
        </>
      }
    />
  )
}

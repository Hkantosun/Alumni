import { DataTable } from '@/components/DataTable'
import { StatusBadge } from '@/components/StatusBadge'
import { postAction } from '@/lib/api'
import type { Application } from '@/lib/types'
import { Panel, formatDate, inputClass } from '../dashboard/shared'
import { APPLICATION_STATUSES, applicationStatusLabel, useAdminAction, type Reload } from './common'

export function ApplicationsTab({ applications, reload }: { applications: Application[]; reload: Reload }) {
  const { pending, run } = useAdminAction(reload)
  const busy = pending !== null
  return (
    <Panel title="Başvurular">
      <DataTable<Application>
        caption="Başvurular"
        rows={applications}
        searchKeys={['applicantName', 'applicantEmail', 'jobTitle', 'jobCompany']}
        getRowId={(a) => a.id}
        emptyText="Henüz başvuru yok."
        columns={[
          { key: 'applicantName', header: 'Başvuran', render: (a) => a.applicantName ?? a.applicantEmail ?? '-' },
          { key: 'jobTitle', header: 'İlan', render: (a) => a.jobTitle ?? '-' },
          { key: 'jobCompany', header: 'Şirket', render: (a) => a.jobCompany ?? '-' },
          { key: 'created_at', header: 'Tarih', render: (a) => formatDate(a.created_at) },
          { key: 'status', header: 'Durum', render: (a) => <StatusBadge status={a.status} label={applicationStatusLabel(a.status)} /> },
          {
            key: 'change',
            header: 'Durumu değiştir',
            render: (a) => {
              const options: string[] = APPLICATION_STATUSES.includes(a.status as never) ? [...APPLICATION_STATUSES] : [a.status, ...APPLICATION_STATUSES]
              return (
                <select
                  aria-label={`Durum: ${a.applicantName ?? a.applicantEmail ?? `başvuru ${a.id}`}`}
                  className={`${inputClass} w-auto`}
                  value={a.status}
                  disabled={busy}
                  onChange={(e) => void run(`status-${a.id}`, () => postAction(`/admin/applications/${a.id}/status`, { status: e.target.value }))}
                >
                  {options.map((s) => (
                    <option key={s} value={s}>
                      {applicationStatusLabel(s)}
                    </option>
                  ))}
                </select>
              )
            },
          },
        ]}
      />
    </Panel>
  )
}

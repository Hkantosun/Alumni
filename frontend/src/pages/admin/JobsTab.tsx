import { DataTable } from '@/components/DataTable'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { postAction } from '@/lib/api'
import type { JobPosting } from '@/lib/types'
import { Panel, formatDate } from '../dashboard/shared'
import { DeleteButton, useAdminAction, type Reload } from './common'

export function JobsTab({ jobPostings, reload }: { jobPostings: JobPosting[]; reload: Reload }) {
  const { pending, run, confirmRun } = useAdminAction(reload)
  const busy = pending !== null
  return (
    <Panel title="İş ilanları">
      <DataTable<JobPosting>
        caption="İş ilanları"
        rows={jobPostings}
        searchKeys={['title', 'company', 'postedBy']}
        getRowId={(j) => j.id}
        emptyText="Henüz ilan yok."
        columns={[
          { key: 'title', header: 'İlan' },
          { key: 'company', header: 'Şirket' },
          { key: 'postedBy', header: 'Paylaşan', render: (j) => j.postedBy ?? '-' },
          { key: 'is_active', header: 'Durum', render: (j) => <StatusBadge status={j.is_active ? 'active' : 'inactive'} /> },
          { key: 'created_at', header: 'Tarih', render: (j) => formatDate(j.created_at) },
          {
            key: 'actions',
            header: 'İşlemler',
            render: (j) => (
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  disabled={busy}
                  aria-label={`${j.is_active ? 'Pasif yap' : 'Yayınla'}: ${j.title}`}
                  onClick={() => void run(`active-${j.id}`, () => postAction(`/admin/job-postings/${j.id}/toggle-active`, {}))}
                >
                  {j.is_active ? 'Pasif yap' : 'Yayınla'}
                </Button>
                <DeleteButton
                  label={`Sil: ${j.title}`}
                  title="İlan silinsin mi?"
                  description={`"${j.title}" ilanı kalıcı olarak silinecek.`}
                  disabled={busy}
                  onConfirm={() => confirmRun(`delete-job-${j.id}`, () => postAction(`/admin/job-postings/${j.id}/delete`, {}))}
                />
              </div>
            ),
          },
        ]}
      />
    </Panel>
  )
}

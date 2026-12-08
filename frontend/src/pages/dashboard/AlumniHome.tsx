import { DataTable } from '@/components/DataTable'
import { ProfileSummary } from '@/components/ProfileSummary'
import { StatCard } from '@/components/StatCard'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { postAction } from '@/lib/api'
import type { DashboardData, JobPosting, MentorshipRequest } from '@/lib/types'
import { Layout, Panel, formatDate, linkClass, useAction } from './shared'

export function AlumniHome({ data, reload }: { data: DashboardData; reload: () => Promise<void> }) {
  const { user, roleProfile, myJobPostings, mentorshipRequests } = data
  const { pending, run } = useAction(reload)
  const open = roleProfile?.available_for_mentorship === true

  const respond = (id: number, status: 'accepted' | 'rejected') =>
    run(`${status}-${id}`, () => postAction(`/dashboard/mentorship-requests/${id}/respond`, { status }))

  return (
    <Layout
      kpis={
        <>
          <StatCard label="İlan" value={myJobPostings.length} />
          <StatCard label="Bekleyen talep" value={mentorshipRequests.filter((r) => r.status === 'pending').length} />
          <StatCard label="Kabul edilen talep" value={mentorshipRequests.filter((r) => r.status === 'accepted').length} />
        </>
      }
      main={
        <>
          <Panel title="Gelen mentörlük talepleri">
            <DataTable<MentorshipRequest>
              caption="Gelen mentörlük talepleri"
              rows={mentorshipRequests}
              searchKeys={['student_name', 'request_message']}
              getRowId={(r) => r.id}
              emptyText="Henüz gelen talep yok."
              columns={[
                {
                  key: 'student_name',
                  header: 'Öğrenci',
                  render: (r) => (
                    <div>
                      <div>{r.student_name ?? '-'}</div>
                      <div className="text-xs text-muted-foreground">{r.student_email}</div>
                    </div>
                  ),
                },
                {
                  key: 'request_message',
                  header: 'Mesaj',
                  render: (r) => <div className="w-64 whitespace-normal break-words">{r.request_message}</div>,
                },
                { key: 'status', header: 'Durum', render: (r) => <StatusBadge status={r.status} /> },
                {
                  key: 'actions',
                  header: 'Yanıt',
                  render: (r) =>
                    r.status === 'pending' ? (
                      <div className="flex gap-2">
                        <Button variant="primary" disabled={pending !== null} onClick={() => void respond(r.id, 'accepted')}>
                          Kabul Et
                        </Button>
                        <Button variant="danger" disabled={pending !== null} onClick={() => void respond(r.id, 'rejected')}>
                          Reddet
                        </Button>
                      </div>
                    ) : (
                      '-'
                    ),
                },
              ]}
            />
          </Panel>
          <Panel
            title="Paylaştığım ilanlar"
            action={
              <a href={`/users/${user.id}/job-postings`} className={linkClass}>
                İlan ekle / yönet
              </a>
            }
          >
            <DataTable<JobPosting>
              caption="Paylaştığım ilanlar"
              rows={myJobPostings}
              searchKeys={['title', 'company']}
              getRowId={(r) => r.id}
              emptyText="Henüz ilan paylaşmadınız."
              columns={[
                { key: 'title', header: 'İlan' },
                { key: 'company', header: 'Şirket' },
                { key: 'created_at', header: 'Tarih', render: (r) => formatDate(r.created_at) },
                {
                  key: 'applications',
                  header: 'Başvurular',
                  render: (r) => (
                    <a href={`/job-postings/${r.id}/applications`} className={linkClass}>
                      Başvuruları gör
                    </a>
                  ),
                },
              ]}
            />
          </Panel>
        </>
      }
      side={
        <>
          <Panel title="Mentörlük durumu">
            {roleProfile ? (
              <div className="space-y-3">
                <p className="text-sm">
                  Şu an{' '}
                  <StatusBadge
                    status={open ? 'active' : 'inactive'}
                    label={open ? 'Mentörlüğe Açık' : 'Mentörlüğe Kapalı'}
                  />
                </p>
                <Button
                  variant={open ? 'outline' : 'primary'}
                  disabled={pending !== null}
                  onClick={() => void run('toggle', () => postAction('/dashboard/toggle-mentorship', {}))}
                >
                  {open ? 'Mentörlüğü kapat' : 'Mentörlüğü aç'}
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Rol profili tanımlanmamış</p>
            )}
          </Panel>
          <ProfileSummary user={user} roleProfile={roleProfile} />
        </>
      }
    />
  )
}

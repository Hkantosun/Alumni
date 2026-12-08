import { useState, type FormEvent } from 'react'
import { DataTable } from '@/components/DataTable'
import { ProfileSummary } from '@/components/ProfileSummary'
import { StatCard } from '@/components/StatCard'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { postAction } from '@/lib/api'
import type { Application, DashboardData, MentorshipRequest } from '@/lib/types'
import { Field, Layout, Panel, formatDate, inputClass, linkClass, useAction } from './shared'

export function StudentHome({ data, reload }: { data: DashboardData; reload: () => Promise<void> }) {
  const { user, roleProfile, myApplications, mentorshipRequests, availableMentors } = data
  const { pending, run } = useAction(reload)
  const [mentor, setMentor] = useState('')
  const [message, setMessage] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    const ok = await run('request', () =>
      postAction('/dashboard/mentorship-request', { mentor_alumni_id: mentor, request_message: message }),
    )
    if (ok) {
      setMentor('')
      setMessage('')
    }
  }

  return (
    <Layout
      kpis={
        <>
          <StatCard label="Başvuru" value={myApplications.length} />
          <StatCard label="Bekleyen başvuru" value={myApplications.filter((a) => a.status === 'pending').length} />
          <StatCard label="Mentörlük talebi" value={mentorshipRequests.length} />
          <StatCard label="Uygun mentör" value={availableMentors.length} />
        </>
      }
      main={
        <>
          <Panel
            title="Başvurularım"
            action={
              <a href={`/users/${user.id}/applications`} className={linkClass}>
                Tümünü yönet
              </a>
            }
          >
            <DataTable<Application>
              caption="Başvurularım"
              rows={myApplications}
              searchKeys={['jobTitle', 'jobCompany']}
              getRowId={(r) => r.id}
              emptyText="Henüz başvurunuz yok."
              columns={[
                { key: 'jobTitle', header: 'İlan', render: (r) => r.jobTitle ?? '-' },
                { key: 'jobCompany', header: 'Şirket', render: (r) => r.jobCompany ?? '-' },
                { key: 'status', header: 'Durum', render: (r) => <StatusBadge status={r.status} /> },
                { key: 'created_at', header: 'Tarih', render: (r) => formatDate(r.created_at) },
              ]}
            />
          </Panel>
          <Panel title="Mentörlük taleplerim">
            <DataTable<MentorshipRequest>
              caption="Mentörlük taleplerim"
              rows={mentorshipRequests}
              getRowId={(r) => r.id}
              emptyText="Henüz mentörlük talebiniz yok."
              columns={[
                { key: 'mentor_name', header: 'Mentör', render: (r) => r.mentor_name ?? '-' },
                { key: 'mentor_company', header: 'Şirket', render: (r) => r.mentor_company ?? '-' },
                { key: 'status', header: 'Durum', render: (r) => <StatusBadge status={r.status} /> },
                {
                  key: 'request_message',
                  header: 'Mesaj',
                  render: (r) => <div className="w-64 whitespace-normal break-words">{r.request_message}</div>,
                },
              ]}
            />
          </Panel>
        </>
      }
      side={
        <>
          <Panel title="Yeni mentörlük talebi">
            {availableMentors.length === 0 ? (
              <p className="text-sm text-muted-foreground">Şu an mentörlüğe açık mezun yok.</p>
            ) : (
              <form onSubmit={submit} className="space-y-3">
                <Field id="mentor_alumni_id" label="Mentör mezun *">
                  <select
                    id="mentor_alumni_id"
                    className={inputClass}
                    required
                    value={mentor}
                    onChange={(e) => setMentor(e.target.value)}
                  >
                    <option value="">Seçin</option>
                    {availableMentors.map((m) => (
                      <option key={m.alumni_profile_id} value={m.alumni_profile_id}>
                        {`${m.name} — ${m.current_job_title || 'Mezun'} (${m.current_company || m.department_code || '-'})`}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id="request_message" label="Talep mesajınız *">
                  <textarea
                    id="request_message"
                    className={inputClass}
                    rows={3}
                    required
                    placeholder="ör. Kariyer ve staj tavsiyesi almak istiyorum."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </Field>
                <Button type="submit" variant="primary" disabled={pending === 'request'}>
                  {pending === 'request' ? 'Gönderiliyor…' : 'Talep gönder'}
                </Button>
              </form>
            )}
          </Panel>
          <ProfileSummary user={user} roleProfile={roleProfile} />
        </>
      }
    />
  )
}

import { useState, type FormEvent } from 'react'
import { DataTable } from '@/components/DataTable'
import { ProfileSummary } from '@/components/ProfileSummary'
import { StatCard } from '@/components/StatCard'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { postAction } from '@/lib/api'
import type { Announcement, DashboardData } from '@/lib/types'
import { Field, Layout, Panel, formatDate, inputClass, linkClass, useAction } from './shared'

export function AcademicHome({ data, reload }: { data: DashboardData; reload: () => Promise<void> }) {
  const { user, roleProfile, recentAnnouncements } = data
  const { pending, run } = useAction(reload)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Akademik')
  const [content, setContent] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    const ok = await run('announce', () => postAction('/dashboard/announcements', { title, category, content }))
    if (ok) {
      setTitle('')
      setCategory('Akademik')
      setContent('')
    }
  }

  return (
    <Layout
      kpis={
        <>
          <StatCard label="Duyuru" value={recentAnnouncements.length} />
          <StatCard label="Sabit duyuru" value={recentAnnouncements.filter((a) => a.is_pinned).length} />
        </>
      }
      main={
        <Panel
          title="Son duyurular"
          action={
            <a href="/announcements" className={linkClass}>
              Tüm duyurular
            </a>
          }
        >
          <DataTable<Announcement>
            caption="Son duyurular"
            rows={recentAnnouncements}
            searchKeys={['title', 'category', 'author']}
            getRowId={(r) => r.id}
            emptyText="Henüz duyuru yok."
            columns={[
              {
                key: 'title',
                header: 'Duyuru',
                render: (r) => (
                  <span className="inline-flex flex-wrap items-center gap-2">
                    {r.title}
                    {r.is_pinned && <StatusBadge status="pinned" />}
                  </span>
                ),
              },
              { key: 'category', header: 'Kategori' },
              { key: 'author', header: 'Yazar' },
              { key: 'created_at', header: 'Tarih', render: (r) => formatDate(r.created_at) },
            ]}
          />
        </Panel>
      }
      side={
        <>
          <Panel title="Duyuru yayınla">
            <form onSubmit={submit} className="space-y-3">
              <Field id="ann_title" label="Başlık *">
                <input
                  id="ann_title"
                  className={inputClass}
                  required
                  placeholder="ör. Bitirme Projesi Takvimi"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </Field>
              <Field id="ann_cat" label="Kategori">
                <input id="ann_cat" className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)} />
              </Field>
              <Field id="ann_content" label="İçerik *">
                <textarea
                  id="ann_content"
                  className={inputClass}
                  rows={4}
                  required
                  placeholder="Öğrenciler ve mezunlar için duyuru metni..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </Field>
              <Button type="submit" variant="primary" disabled={pending === 'announce'}>
                {pending === 'announce' ? 'Yayınlanıyor…' : 'Duyuru yayınla'}
              </Button>
            </form>
          </Panel>
          <ProfileSummary user={user} roleProfile={roleProfile} />
        </>
      }
    />
  )
}

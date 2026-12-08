import { useState, type FormEvent } from 'react'
import { DataTable } from '@/components/DataTable'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { postAction } from '@/lib/api'
import type { Announcement } from '@/lib/types'
import { Field, Panel, formatDate, inputClass } from '../dashboard/shared'
import { DeleteButton, useAdminAction, type Reload } from './common'

export function AnnouncementsTab({ announcements, reload }: { announcements: Announcement[]; reload: Reload }) {
  const { pending, run, confirmRun } = useAdminAction(reload)
  const [form, setForm] = useState({ title: '', content: '', category: '' })
  const busy = pending !== null
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    const ok = await run('create-announcement', () => postAction('/admin/announcements', form))
    if (ok) setForm({ title: '', content: '', category: '' })
  }

  return (
    <div className="space-y-4">
      <Panel title="Yeni duyuru">
        <form onSubmit={submit} className="grid gap-3">
          <Field id="ann-title" label="Başlık">
            <input id="ann-title" className={inputClass} required value={form.title} onChange={set('title')} />
          </Field>
          <Field id="ann-category" label="Kategori">
            <input id="ann-category" className={inputClass} placeholder="Sistem" value={form.category} onChange={set('category')} />
          </Field>
          <Field id="ann-content" label="İçerik">
            <textarea id="ann-content" className={inputClass} rows={4} required value={form.content} onChange={set('content')} />
          </Field>
          <div>
            <Button type="submit" variant="primary" disabled={busy}>
              Duyuru yayınla
            </Button>
          </div>
        </form>
      </Panel>
      <Panel title="Duyurular">
        <DataTable<Announcement>
          caption="Duyurular"
          rows={announcements}
          searchKeys={['title', 'category', 'author']}
          getRowId={(a) => a.id}
          emptyText="Henüz duyuru yok."
          columns={[
            { key: 'title', header: 'Başlık' },
            { key: 'category', header: 'Kategori' },
            { key: 'author', header: 'Yazar' },
            { key: 'is_pinned', header: 'Durum', render: (a) => (a.is_pinned ? <StatusBadge status="pinned" /> : <span className="text-muted-foreground">-</span>) },
            { key: 'created_at', header: 'Tarih', render: (a) => formatDate(a.created_at) },
            {
              key: 'actions',
              header: 'İşlemler',
              render: (a) => (
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    disabled={busy}
                    aria-label={`${a.is_pinned ? 'Sabitlemeyi kaldır' : 'Sabitle'}: ${a.title}`}
                    onClick={() => void run(`pin-${a.id}`, () => postAction(`/admin/announcements/${a.id}/toggle-pin`, {}))}
                  >
                    {a.is_pinned ? 'Sabitlemeyi kaldır' : 'Sabitle'}
                  </Button>
                  <DeleteButton
                    label={`Sil: ${a.title}`}
                    title="Duyuru silinsin mi?"
                    description={`"${a.title}" duyurusu kalıcı olarak silinecek.`}
                    disabled={busy}
                    onConfirm={() => confirmRun(`delete-ann-${a.id}`, () => postAction(`/admin/announcements/${a.id}/delete`, {}))}
                  />
                </div>
              ),
            },
          ]}
        />
      </Panel>
    </div>
  )
}

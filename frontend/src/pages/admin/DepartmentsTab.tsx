import { useState, type FormEvent } from 'react'
import { DataTable } from '@/components/DataTable'
import { Button } from '@/components/ui/button'
import { postAction } from '@/lib/api'
import type { Department } from '@/lib/types'
import { Field, Panel, inputClass } from '../dashboard/shared'
import { DeleteButton, useAdminAction, type Reload } from './common'

export function DepartmentsTab({ departments, reload }: { departments: Department[]; reload: Reload }) {
  const { pending, run, confirmRun } = useAdminAction(reload)
  const [form, setForm] = useState({ code: '', name: '', faculty: '', description: '' })
  const busy = pending !== null
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    const ok = await run('create-department', () => postAction('/admin/departments', form))
    if (ok) setForm({ code: '', name: '', faculty: '', description: '' })
  }

  return (
    <div className="space-y-4">
      <Panel title="Yeni bölüm">
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <Field id="dept-code" label="Kod">
            <input id="dept-code" className={inputClass} required value={form.code} onChange={set('code')} />
          </Field>
          <Field id="dept-name" label="Ad">
            <input id="dept-name" className={inputClass} required value={form.name} onChange={set('name')} />
          </Field>
          <Field id="dept-faculty" label="Fakülte">
            <input id="dept-faculty" className={inputClass} required value={form.faculty} onChange={set('faculty')} />
          </Field>
          <Field id="dept-description" label="Açıklama">
            <input id="dept-description" className={inputClass} value={form.description} onChange={set('description')} />
          </Field>
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" disabled={busy}>
              Bölüm ekle
            </Button>
          </div>
        </form>
      </Panel>
      <Panel title="Bölümler">
        <DataTable<Department>
          caption="Bölümler"
          rows={departments}
          searchKeys={['code', 'name', 'faculty']}
          getRowId={(d) => d.id}
          emptyText="Henüz bölüm yok."
          columns={[
            { key: 'code', header: 'Kod' },
            { key: 'name', header: 'Ad' },
            { key: 'faculty', header: 'Fakülte' },
            { key: 'usersCount', header: 'Kullanıcı', render: (d) => d.usersCount ?? 0 },
            {
              key: 'actions',
              header: 'İşlemler',
              render: (d) => (
                <DeleteButton
                  label={`Sil: ${d.code}`}
                  title="Bölüm silinsin mi?"
                  description={`${d.code} - ${d.name} bölümü silinecek. Bağlı profiller varsa işlem başarısız olabilir.`}
                  disabled={busy}
                  onConfirm={() => confirmRun(`delete-dept-${d.id}`, () => postAction(`/admin/departments/${d.id}/delete`, {}))}
                />
              ),
            },
          ]}
        />
      </Panel>
    </div>
  )
}

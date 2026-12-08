import { useState } from 'react'
import { ROLE_LABELS, displayName } from '@/components/AppShell'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { DataTable } from '@/components/DataTable'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { postAction } from '@/lib/api'
import type { PanelUser, Role } from '@/lib/types'
import { Panel, inputClass } from '../dashboard/shared'
import { DeleteButton, useAdminAction, type Reload } from './common'

const ROLES: Role[] = ['student', 'alumni', 'academic_staff', 'admin']

function RoleCell({
  user,
  name,
  isSelf,
  disabled,
  onSave,
}: {
  user: PanelUser
  name: string
  isSelf: boolean
  disabled: boolean
  onSave: (role: Role) => Promise<void>
}) {
  const [role, setRole] = useState<Role>(user.role)
  const changed = role !== user.role
  const save = (
    <Button variant="outline" disabled={disabled || !changed} aria-label={`Rolü kaydet: ${name}`} onClick={isSelf ? undefined : () => void onSave(role)}>
      Kaydet
    </Button>
  )
  return (
    <div className="flex items-center gap-2">
      <select
        aria-label={`Rol: ${name}`}
        className={`${inputClass} w-auto`}
        value={role}
        disabled={disabled}
        onChange={(e) => setRole(e.target.value as Role)}
      >
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {ROLE_LABELS[r] ?? r}
          </option>
        ))}
      </select>
      {isSelf ? (
        <ConfirmDialog
          title="Kendi rolünüzü değiştirmek üzeresiniz"
          description="Rolünüz admin olmaktan çıkarsa yönetim paneline erişiminizi kaybedersiniz. Devam edilsin mi?"
          confirmLabel="Rolü değiştir"
          trigger={save}
          onConfirm={() => onSave(role)}
        />
      ) : (
        save
      )}
    </div>
  )
}

export function UsersTab({ users, meId, reload }: { users: PanelUser[]; meId: number; reload: Reload }) {
  const { pending, run, confirmRun } = useAdminAction(reload)
  const busy = pending !== null

  return (
    <Panel title="Kullanıcılar">
      <DataTable<PanelUser>
        caption="Kullanıcılar"
        rows={users}
        searchKeys={['name', 'email']}
        getRowId={(u) => u.id}
        emptyText="Henüz kullanıcı yok."
        columns={[
          {
            key: 'name',
            header: 'Kullanıcı',
            render: (u) => (
              <div>
                <div className="font-medium">{displayName(u)}</div>
                <div className="text-xs text-muted-foreground">{u.email}</div>
              </div>
            ),
          },
          {
            key: 'role',
            header: 'Rol',
            render: (u) => {
              const isSelf = u.id === meId
              const name = displayName(u)
              return (
                <RoleCell
                  key={`${u.id}-${u.role}`}
                  user={u}
                  name={name}
                  isSelf={isSelf}
                  disabled={busy}
                  onSave={(role) => confirmRun(`role-${u.id}`, () => postAction(`/admin/users/${u.id}/role`, { role }))}
                />
              )
            },
          },
          {
            key: 'status',
            header: 'Durum',
            render: (u) => (
              <div className="flex flex-wrap gap-1">
                <StatusBadge status={u.is_active ? 'active' : 'inactive'} />
                <StatusBadge status={u.is_verified ? 'verified' : 'unverified'} />
              </div>
            ),
          },
          {
            key: 'actions',
            header: 'İşlemler',
            render: (u) => {
              const name = displayName(u)
              return (
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    disabled={busy}
                    aria-label={`${u.is_verified ? 'Doğrulamayı kaldır' : 'Doğrula'}: ${name}`}
                    onClick={() => void run(`verify-${u.id}`, () => postAction(`/admin/users/${u.id}/toggle-verified`, {}))}
                  >
                    {u.is_verified ? 'Doğrulamayı kaldır' : 'Doğrula'}
                  </Button>
                  {u.id !== meId && (
                    <>
                      <Button
                        variant="outline"
                        disabled={busy}
                        aria-label={`${u.is_active ? 'Pasif yap' : 'Aktif yap'}: ${name}`}
                        onClick={() => void run(`active-${u.id}`, () => postAction(`/admin/users/${u.id}/toggle-active`, {}))}
                      >
                        {u.is_active ? 'Pasif yap' : 'Aktif yap'}
                      </Button>
                      <DeleteButton
                        label={`Sil: ${name}`}
                        title="Kullanıcı silinsin mi?"
                        description={`${name} (${u.email}) kalıcı olarak silinecek. Bu işlem geri alınamaz.`}
                        disabled={busy}
                        onConfirm={() => confirmRun(`delete-${u.id}`, () => postAction(`/admin/users/${u.id}/delete`, {}))}
                      />
                    </>
                  )}
                </div>
              )
            },
          },
        ]}
      />
    </Panel>
  )
}

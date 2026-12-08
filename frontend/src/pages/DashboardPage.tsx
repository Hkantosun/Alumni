import { AppShell } from '@/components/AppShell'
import { StateBlock } from '@/components/StateBlock'
import { getJson } from '@/lib/api'
import type { DashboardData, Role } from '@/lib/types'
import { AcademicHome } from './dashboard/AcademicHome'
import { AdminHome } from './dashboard/AdminHome'
import { AlumniHome } from './dashboard/AlumniHome'
import { StudentHome } from './dashboard/StudentHome'
import { useLoad } from './dashboard/shared'

const TITLES: Record<Role, string> = {
  student: 'Öğrenci Paneli',
  alumni: 'Mezun Paneli',
  academic_staff: 'Akademik Personel Paneli',
  admin: 'Yönetici Paneli',
}

export function DashboardPage() {
  const { state, reload } = useLoad(() => getJson<DashboardData>('/api/panel/dashboard'))

  if (state.status !== 'ready') {
    return (
      <AppShell title="Panelim" activeKey="dashboard">
        <StateBlock
          state={state.status}
          message={state.status === 'error' ? state.message : undefined}
          onRetry={() => void reload()}
        />
      </AppShell>
    )
  }

  const { data } = state
  const role = data.user.role
  return (
    <AppShell title={TITLES[role] ?? 'Panelim'} user={data.user} activeKey="dashboard">
      {role === 'student' && <StudentHome data={data} reload={reload} />}
      {role === 'alumni' && <AlumniHome data={data} reload={reload} />}
      {role === 'academic_staff' && <AcademicHome data={data} reload={reload} />}
      {role === 'admin' && <AdminHome />}
    </AppShell>
  )
}

import { useEffect, useState } from 'react'
import { AppShell } from '@/components/AppShell'
import { StateBlock } from '@/components/StateBlock'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs'
import { getJson } from '@/lib/api'
import type { AdminData } from '@/lib/types'
import { useLoad } from './dashboard/shared'
import { AnnouncementsTab } from './admin/AnnouncementsTab'
import { ApplicationsTab } from './admin/ApplicationsTab'
import { DepartmentsTab } from './admin/DepartmentsTab'
import { JobsTab } from './admin/JobsTab'
import { OverviewTab } from './admin/OverviewTab'
import { UsersTab } from './admin/UsersTab'

const TABS = [
  { id: 'overview', label: 'Genel Bakış' },
  { id: 'users', label: 'Kullanıcılar' },
  { id: 'departments', label: 'Bölümler' },
  { id: 'announcements', label: 'Duyurular' },
  { id: 'jobs', label: 'İlanlar' },
  { id: 'applications', label: 'Başvurular' },
] as const

type TabId = (typeof TABS)[number]['id']

function isTabId(value: unknown): value is TabId {
  return TABS.some((t) => t.id === value)
}

function tabFromUrl(): TabId {
  const value = new URLSearchParams(window.location.search).get('tab')
  return isTabId(value) ? value : 'overview'
}

export function AdminPage() {
  const [tab, setTab] = useState<TabId>(tabFromUrl)
  const { state, reload } = useLoad(() => getJson<AdminData>('/api/panel/admin'))

  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.get('tab') === tab) return
    url.searchParams.set('tab', tab)
    window.history.replaceState(null, '', url)
  }, [tab])

  if (state.status !== 'ready') {
    return (
      <AppShell title="Admin Paneli" activeKey="admin">
        <StateBlock
          state={state.status}
          message={state.status === 'error' ? state.message : undefined}
          onRetry={() => void reload()}
        />
      </AppShell>
    )
  }

  const { data } = state
  return (
    <AppShell title="Admin Paneli" user={data.user} activeKey="admin">
      <Tabs value={tab} onValueChange={(v) => isTabId(v) && setTab(v)}>
        <TabsList aria-label="Yönetim bölümleri">
          {TABS.map((t) => (
            <TabsTab key={t.id} value={t.id}>
              {t.label}
            </TabsTab>
          ))}
        </TabsList>
        <TabsPanel value="overview">
          <OverviewTab data={data} />
        </TabsPanel>
        <TabsPanel value="users">
          <UsersTab users={data.users} meId={data.user.id} reload={reload} />
        </TabsPanel>
        <TabsPanel value="departments">
          <DepartmentsTab departments={data.departments} reload={reload} />
        </TabsPanel>
        <TabsPanel value="announcements">
          <AnnouncementsTab announcements={data.announcements} reload={reload} />
        </TabsPanel>
        <TabsPanel value="jobs">
          <JobsTab jobPostings={data.jobPostings} reload={reload} />
        </TabsPanel>
        <TabsPanel value="applications">
          <ApplicationsTab applications={data.applications} reload={reload} />
        </TabsPanel>
      </Tabs>
    </AppShell>
  )
}

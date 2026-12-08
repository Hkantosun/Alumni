import { Drawer } from '@base-ui/react/drawer'
import { useEffect, useState, type ReactNode } from 'react'
import { Toaster } from 'sonner'
import { Sidebar } from '@/components/Sidebar'
import { navFor } from '@/lib/nav'
import type { PanelUser, Role } from '@/lib/types'

export const ROLE_LABELS: Record<string, string> = {
  student: 'Öğrenci',
  alumni: 'Mezun',
  academic_staff: 'Akademik Personel',
  admin: 'Yönetici',
}

export function displayName(user: Pick<PanelUser, 'name' | 'first_name' | 'last_name' | 'email'>): string {
  return user.name || [user.first_name, user.last_name].filter(Boolean).join(' ') || user.email
}

/** Unread messages plus pending connection requests, for the Mesajlar item; quiet on failure. */
function useMessageBadge(signedIn: boolean): Record<string, number> {
  const [total, setTotal] = useState(0)
  useEffect(() => {
    if (!signedIn) return
    let alive = true
    const load = () =>
      fetch('/api/messages/summary', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { total?: number } | null) => { if (alive && d) setTotal(Number(d.total) || 0) })
        .catch(() => {})
    load()
    const timer = window.setInterval(load, 60000)
    return () => { alive = false; window.clearInterval(timer) }
  }, [signedIn])
  return { messages: total }
}

export interface AppShellProps {
  /** Page title shown in the header (Source Serif 4). */
  title: string
  /** Current user; undefined while the first load is pending (nav shows guest items). */
  user?: Pick<PanelUser, 'id' | 'name' | 'first_name' | 'last_name' | 'email'> & { role: Role }
  /** NavItem.key to mark with aria-current="page": 'dashboard' or 'admin'. */
  activeKey: 'dashboard' | 'admin'
  children: ReactNode
}

export function AppShell({ title, user, activeKey, children }: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const items = navFor(user?.role, user?.id)
  const badges = useMessageBadge(Boolean(user))

  return (
    <div className="min-h-dvh bg-background text-foreground lg:pl-60">
      <a
        href="#icerik"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2"
      >
        İçeriğe geç
      </a>

      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-border bg-card lg:block">
        <Sidebar items={items} activeKey={activeKey} badges={badges} />
      </aside>

      <Drawer.Root open={menuOpen} onOpenChange={setMenuOpen} swipeDirection="left">
        <Drawer.Portal>
          <Drawer.Backdrop className="fixed inset-0 z-40 bg-black/30 transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 lg:hidden" />
          <Drawer.Viewport className="fixed inset-0 z-50 lg:hidden">
            <Drawer.Popup className="h-full w-72 max-w-[85vw] border-r border-border bg-card outline-none transition-transform [transform:translateX(var(--drawer-swipe-movement-x,0px))] data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full">
              <Drawer.Title className="sr-only">Menü</Drawer.Title>
              <Drawer.Description className="sr-only">Sayfa gezinme bağlantıları</Drawer.Description>
              <Drawer.Content className="h-full">
                <Sidebar items={items} activeKey={activeKey} badges={badges} onNavigate={() => setMenuOpen(false)} />
              </Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>

        <header className="sticky top-0 z-30 flex min-h-14 items-center gap-3 border-b border-border bg-card px-4 lg:px-8">
          <Drawer.Trigger
            aria-label="Menüyü aç"
            className="inline-flex size-11 items-center justify-center rounded-lg border border-border lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </Drawer.Trigger>
          <h1 className="min-w-0 flex-1 truncate font-title text-2xl text-primary">{title}</h1>
          {user && (
            <p className="hidden max-w-[40%] truncate sm:block text-right text-sm">
              <span className="font-medium">{displayName(user)}</span>
              <span className="hidden text-muted-foreground sm:inline"> · {ROLE_LABELS[user.role] ?? user.role}</span>
            </p>
          )}
        </header>
      </Drawer.Root>

      <main id="icerik" className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-8" tabIndex={-1}>
        {children}
      </main>

      <footer className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground lg:px-8">
        UI:{' '}
        <a href="https://shitui.in" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          ShitUI
        </a>
      </footer>

      <Toaster position="bottom-right" closeButton />
    </div>
  )
}

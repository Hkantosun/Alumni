import type { NavItem } from '@/lib/nav'
import { LOGOUT_URL } from '@/lib/nav'
import { cn } from '@/lib/utils'

export interface SidebarProps {
  items: NavItem[]
  /** NavItem.key of the current page ('dashboard' or 'admin'). */
  activeKey?: string
  /** Called after a link is clicked (closes the mobile drawer). */
  onNavigate?: () => void
  /** Counts shown next to items, by NavItem.key (e.g. unread messages on 'messages'). */
  badges?: Record<string, number>
}

export function Sidebar({ items, activeKey, onNavigate, badges }: SidebarProps) {
  return (
    <div className="flex h-full flex-col">
      <a href="/home" className="flex items-center gap-2.5 px-5 py-5 text-lg font-bold text-primary">
        <img src="/images/ybs-muhur-256.png" alt="" width={44} height={44} style={{ borderRadius: "50%" }} />
        YBS Portal
      </a>
      <nav aria-label="Ana menü" className="flex-1 overflow-y-auto px-3">
        <ul className="flex flex-col gap-0.5">
          {items.map((item) => {
            const active = item.key === activeKey
            return (
              <li key={item.key}>
                <a
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={onNavigate}
                  className={cn(
                    'flex min-h-11 items-center rounded-lg border-l-2 px-3 text-sm font-medium transition-colors lg:min-h-9',
                    active
                      ? 'border-accent bg-primary/5 text-primary'
                      : 'border-transparent text-foreground hover:bg-muted',
                  )}
                >
                  {item.label}
                  {badges?.[item.key] ? (
                    <span
                      className="ml-auto min-w-5 rounded-full bg-[#b4472f] px-1.5 text-center text-[11px] font-semibold leading-5 text-white"
                      aria-label={`${badges[item.key]} yeni`}
                    >
                      {badges[item.key] > 99 ? '99+' : badges[item.key]}
                    </span>
                  ) : null}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
      <form action={LOGOUT_URL} method="POST" className="border-t border-border p-3">
        <button
          type="submit"
          className="flex min-h-11 w-full items-center rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted lg:min-h-9"
        >
          Çıkış Yap
        </button>
      </form>
    </div>
  )
}

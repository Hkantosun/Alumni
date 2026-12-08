import { cn } from '@/lib/utils'

const STATUS: Record<string, { label: string; tone: string }> = {
  pending: { label: 'Beklemede', tone: 'border-amber-300 bg-amber-50 text-amber-900' },
  under_review: { label: 'İnceleniyor', tone: 'border-sky-300 bg-sky-50 text-sky-900' },
  withdrawn: { label: 'Geri Çekildi', tone: 'border-slate-300 bg-slate-100 text-slate-800' },
  accepted: { label: 'Kabul Edildi', tone: 'border-emerald-300 bg-emerald-50 text-emerald-900' },
  rejected: { label: 'Reddedildi', tone: 'border-red-300 bg-red-50 text-red-900' },
  completed: { label: 'Tamamlandı', tone: 'border-slate-300 bg-slate-100 text-slate-800' },
  active: { label: 'Aktif', tone: 'border-emerald-300 bg-emerald-50 text-emerald-900' },
  inactive: { label: 'Pasif', tone: 'border-slate-300 bg-slate-100 text-slate-800' },
  verified: { label: 'Doğrulandı', tone: 'border-emerald-300 bg-emerald-50 text-emerald-900' },
  unverified: { label: 'Doğrulanmadı', tone: 'border-amber-300 bg-amber-50 text-amber-900' },
  pinned: { label: 'Sabit', tone: 'border-primary/30 bg-primary/5 text-primary' },
}

export function statusLabel(status: string): string {
  return STATUS[status]?.label ?? status
}

/** Status is always conveyed as text; colour is only reinforcement. */
export function StatusBadge({ status, label, className }: { status: string; label?: string; className?: string }) {
  const known = STATUS[status]
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        known?.tone ?? 'border-border bg-muted text-foreground',
        className,
      )}
    >
      {label ?? known?.label ?? status}
    </span>
  )
}

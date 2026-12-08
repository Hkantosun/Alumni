import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { useAction } from '../dashboard/shared'

export type Reload = () => Promise<void>

/** Application statuses accepted by POST /admin/applications/:id/status. */
export const APPLICATION_STATUSES = ['pending', 'under_review', 'accepted', 'rejected', 'withdrawn'] as const

const APPLICATION_LABELS: Record<string, string> = {
  pending: 'Beklemede',
  under_review: 'İnceleniyor',
  accepted: 'Kabul Edildi',
  rejected: 'Reddedildi',
  withdrawn: 'Geri Çekildi',
}

export function applicationStatusLabel(status: string): string {
  return APPLICATION_LABELS[status] ?? status
}

/** useAction plus `confirmRun`, which throws on failure so an open ConfirmDialog stays open. */
export function useAdminAction(reload: Reload) {
  const { pending, run } = useAction(reload)
  async function confirmRun(key: string, action: () => Promise<{ message: string }>) {
    if (!(await run(key, action))) throw new Error('İşlem başarısız oldu.')
  }
  return { pending, run, confirmRun }
}

export function DeleteButton({
  label,
  title,
  description,
  disabled,
  onConfirm,
}: {
  /** Accessible name, e.g. "Sil: Ada". */
  label: string
  title: string
  description: string
  disabled?: boolean
  onConfirm: () => Promise<void>
}) {
  return (
    <ConfirmDialog
      title={title}
      description={description}
      destructive
      confirmLabel="Sil"
      trigger={
        <Button variant="danger" disabled={disabled} aria-label={label}>
          Sil
        </Button>
      }
      onConfirm={onConfirm}
    />
  )
}

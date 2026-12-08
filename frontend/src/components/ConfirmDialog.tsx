import { AlertDialog } from '@base-ui/react/alert-dialog'
import { useState, type ReactElement } from 'react'
import { Button } from '@/components/ui/button'

export interface ConfirmDialogProps {
  title: string
  description?: string
  /** A single button-like element that opens the dialog. */
  trigger: ReactElement
  /** May be async; the dialog closes after it resolves and stays open if it throws. */
  onConfirm: () => void | Promise<void>
  confirmLabel?: string
  cancelLabel?: string
  /** Red confirm button, for deletions. */
  destructive?: boolean
}

export function ConfirmDialog({
  title,
  description,
  trigger,
  onConfirm,
  confirmLabel = 'Onayla',
  cancelLabel = 'Vazgeç',
  destructive = false,
}: ConfirmDialogProps) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setBusy(true)
    try {
      await onConfirm()
      setOpen(false)
    } catch {
      // The caller reports the failure (toast); keep the dialog open for a retry.
    } finally {
      setBusy(false)
    }
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !busy && setOpen(next)}>
      <AlertDialog.Trigger render={trigger} />
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-black/30 transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <AlertDialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <AlertDialog.Popup className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-sm transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0">
            <AlertDialog.Title className="text-base font-semibold">{title}</AlertDialog.Title>
            {description && (
              <AlertDialog.Description className="mt-2 text-sm text-muted-foreground">{description}</AlertDialog.Description>
            )}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialog.Close render={<Button variant="outline" disabled={busy} />}>{cancelLabel}</AlertDialog.Close>
              <Button variant={destructive ? 'danger' : 'primary'} onClick={confirm} disabled={busy}>
                {busy ? 'İşleniyor…' : confirmLabel}
              </Button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

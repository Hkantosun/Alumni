import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'

export interface StateBlockProps {
  state: 'loading' | 'empty' | 'error'
  /** Overrides the default Turkish text. */
  message?: string
  /** Shown as a "Tekrar dene" button in the error state. */
  onRetry?: () => void
}

const DEFAULTS = {
  loading: 'Yükleniyor…',
  empty: 'Gösterilecek kayıt yok.',
  error: 'Veriler yüklenemedi.',
} as const

export function StateBlock({ state, message, onRetry }: StateBlockProps) {
  const text = message ?? DEFAULTS[state]
  return (
    <div
      role={state === 'error' ? 'alert' : 'status'}
      className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground"
    >
      {state === 'loading' && <Spinner />}
      <p className={state === 'error' ? 'text-red-800' : undefined}>{text}</p>
      {state === 'error' && onRetry && (
        <Button onClick={onRetry} variant="outline">
          Tekrar dene
        </Button>
      )}
    </div>
  )
}

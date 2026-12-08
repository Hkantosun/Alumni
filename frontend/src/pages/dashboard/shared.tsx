import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: T }

/** Loads on mount; reload keeps the current data on screen until new data arrives, and keeps it (with a toast) if the reload fails. */
export function useLoad<T>(loader: () => Promise<T>): { state: LoadState<T>; reload: () => Promise<void> } {
  const [state, setState] = useState<LoadState<T>>({ status: 'loading' })
  const loaderRef = useRef(loader)
  loaderRef.current = loader
  const alive = useRef(true)
  const hasData = useRef(false)

  const reload = useCallback(async () => {
    try {
      const data = await loaderRef.current()
      if (!alive.current) return
      hasData.current = true
      setState({ status: 'ready', data })
    } catch (err) {
      if (!alive.current) return
      const message = err instanceof Error ? err.message : 'Veriler yüklenemedi.'
      // Once data is on screen, a failed reload keeps it and only reports the error.
      if (hasData.current) toast.error(message)
      else setState({ status: 'error', message })
    }
  }, [])

  const retry = useCallback(async () => {
    setState({ status: 'loading' })
    await reload()
  }, [reload])

  useEffect(() => {
    alive.current = true
    void reload()
    return () => {
      alive.current = false
    }
  }, [reload])

  return { state, reload: state.status === 'error' ? retry : reload }
}

/** Runs a POST action: toast, then reload. `pending` holds the key of the running action. */
export function useAction(reload: () => Promise<void>) {
  const [pending, setPending] = useState<string | null>(null)
  const run = useCallback(
    async (key: string, action: () => Promise<{ message: string }>): Promise<boolean> => {
      setPending(key)
      try {
        const res = await action()
        toast.success(res.message || 'İşlem tamamlandı.')
        await reload()
        return true
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'İşlem başarısız oldu.')
        return false
      } finally {
        setPending(null)
      }
    },
    [reload],
  )
  return { pending, run }
}

export function formatDate(value?: string | null): string {
  if (!value) return '-'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '-' : d.toLocaleDateString('tr-TR')
}

export function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Layout({ kpis, main, side }: { kpis: ReactNode; main: ReactNode; side?: ReactNode }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{kpis}</div>
      <div className={cn('grid gap-4', side && 'lg:grid-cols-[minmax(0,1fr)_20rem]')}>
        <div className="min-w-0 space-y-4">{main}</div>
        {side && <div className="min-w-0 space-y-4">{side}</div>}
      </div>
    </div>
  )
}

export const inputClass =
  'block min-h-11 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm lg:min-h-9'

export function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  )
}

export const linkClass = 'font-medium text-primary underline underline-offset-2'

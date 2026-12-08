import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))
vi.mock('sonner', () => ({ toast }))

import { useAction, useLoad } from './shared'

function Harness({ loader }: { loader: () => Promise<{ n: number }> }) {
  const { state, reload } = useLoad(loader)
  const { pending, run } = useAction(reload)
  if (state.status === 'loading') return <p>yükleniyor</p>
  if (state.status === 'error') return <p>hata: {state.message}</p>
  return (
    <div>
      <p>veri {state.data.n}</p>
      <button disabled={pending !== null} onClick={() => void run('go', async () => ({ message: 'Tamam' }))}>
        git
      </button>
    </div>
  )
}

beforeEach(() => {
  toast.success.mockReset()
  toast.error.mockReset()
})
afterEach(cleanup)

describe('useLoad + useAction', () => {
  it('keeps old data and toasts the reload error when the reload after an action fails', async () => {
    const loader = vi
      .fn<() => Promise<{ n: number }>>()
      .mockResolvedValueOnce({ n: 1 })
      .mockRejectedValueOnce(new Error('Yenileme başarısız'))
    render(<Harness loader={loader} />)
    await screen.findByText('veri 1')
    await userEvent.click(screen.getByRole('button', { name: 'git' }))
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Yenileme başarısız'))
    expect(toast.success).toHaveBeenCalledWith('Tamam')
    expect(screen.getByText('veri 1')).toBeTruthy()
    expect(screen.queryByText(/hata:/)).toBeNull()
  })

  it('still shows the error state when the first load fails', async () => {
    render(<Harness loader={async () => Promise.reject(new Error('Sunucu hatası'))} />)
    expect(await screen.findByText('hata: Sunucu hatası')).toBeTruthy()
  })
})

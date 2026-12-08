import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminPage } from './AdminPage'
import type { AdminData } from '@/lib/types'

const TABS = ['Genel Bakış', 'Kullanıcılar', 'Bölümler', 'Duyurular', 'İlanlar', 'Başvurular']

function data(over: Partial<AdminData> = {}): AdminData {
  return {
    user: { id: 1, name: 'Ada Admin', email: 'ada@example.com', role: 'admin' },
    users: [
      { id: 1, name: 'Ada Admin', email: 'ada@example.com', role: 'admin', is_active: true, is_verified: true },
      { id: 2, name: 'Bora Öğrenci', email: 'bora@example.com', role: 'student', is_active: true, is_verified: false },
    ],
    departments: [],
    announcements: [],
    jobPostings: [],
    applications: [],
    ...over,
  }
}

function mockApi(payload: AdminData = data()) {
  const fn = vi.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      return new Response(JSON.stringify({ message: 'Tamam' }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }
    return new Response(JSON.stringify(payload), { status: 200, headers: { 'Content-Type': 'application/json' } })
  })
  vi.stubGlobal('fetch', fn)
  return fn
}

const posts = (fn: ReturnType<typeof mockApi>) => fn.mock.calls.filter(([, init]) => init?.method === 'POST')

beforeEach(() => {
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/admin')
})
afterEach(cleanup)

async function openTab(name: string) {
  await userEvent.click(await screen.findByRole('tab', { name }))
}

describe('AdminPage', () => {
  it('shows six tabs', async () => {
    mockApi()
    render(<AdminPage />)
    for (const name of TABS) expect(await screen.findByRole('tab', { name })).toBeTruthy()
    expect(screen.getAllByRole('tab')).toHaveLength(6)
  })

  it('stores the selected tab in ?tab=, restores it, and falls back on invalid values', async () => {
    mockApi()
    const { unmount } = render(<AdminPage />)
    await openTab('Bölümler')
    expect(window.location.search).toBe('?tab=departments')
    unmount()
    render(<AdminPage />)
    expect((await screen.findByRole('tab', { name: 'Bölümler' })).getAttribute('aria-selected')).toBe('true')
    cleanup()
    window.history.replaceState(null, '', '/admin?tab=nonsense')
    render(<AdminPage />)
    expect((await screen.findByRole('tab', { name: 'Genel Bakış' })).getAttribute('aria-selected')).toBe('true')
  })

  it('does not send a delete request before the confirm dialog is accepted', async () => {
    const fn = mockApi()
    render(<AdminPage />)
    await openTab('Kullanıcılar')
    await userEvent.click(await screen.findByRole('button', { name: 'Sil: Bora Öğrenci' }))
    const dialog = await screen.findByRole('alertdialog')
    expect(posts(fn)).toHaveLength(0)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Vazgeç' }))
    expect(posts(fn)).toHaveLength(0)
    await userEvent.click(await screen.findByRole('button', { name: 'Sil: Bora Öğrenci' }))
    await userEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Sil' }))
    await waitFor(() => expect(posts(fn)).toHaveLength(1))
    expect(posts(fn)[0][0]).toBe('/admin/users/2/delete')
  })

  it('has no delete or deactivate button on the admin own row', async () => {
    mockApi()
    render(<AdminPage />)
    await openTab('Kullanıcılar')
    await screen.findByRole('button', { name: 'Sil: Bora Öğrenci' })
    expect(screen.queryByRole('button', { name: 'Sil: Ada Admin' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Pasif yap: Ada Admin' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Pasif yap: Bora Öğrenci' })).toBeTruthy()
  })

  it('requires confirmation to change the own role, but not another user', async () => {
    const fn = mockApi()
    render(<AdminPage />)
    await openTab('Kullanıcılar')
    await userEvent.selectOptions(await screen.findByLabelText('Rol: Ada Admin'), 'student')
    await userEvent.click(screen.getByRole('button', { name: 'Rolü kaydet: Ada Admin' }))
    const dialog = await screen.findByRole('alertdialog')
    expect(posts(fn)).toHaveLength(0)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Rolü değiştir' }))
    await waitFor(() => expect(posts(fn)).toHaveLength(1))
    expect(posts(fn)[0][0]).toBe('/admin/users/1/role')
    expect(String(posts(fn)[0][1]?.body)).toBe('role=student')

    await userEvent.selectOptions(screen.getByLabelText('Rol: Bora Öğrenci'), 'alumni')
    await userEvent.click(screen.getByRole('button', { name: 'Rolü kaydet: Bora Öğrenci' }))
    await waitFor(() => expect(posts(fn)).toHaveLength(2))
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('creates a department with code, name, faculty and description', async () => {
    const fn = mockApi()
    render(<AdminPage />)
    await openTab('Bölümler')
    await userEvent.type(await screen.findByLabelText('Kod'), 'CENG')
    await userEvent.type(screen.getByLabelText('Ad'), 'Bilgisayar Mühendisliği')
    await userEvent.type(screen.getByLabelText('Fakülte'), 'Mühendislik')
    await userEvent.type(screen.getByLabelText('Açıklama'), 'Lisans')
    await userEvent.click(screen.getByRole('button', { name: 'Bölüm ekle' }))
    await waitFor(() => expect(posts(fn)).toHaveLength(1))
    expect(posts(fn)[0][0]).toBe('/admin/departments')
    const body = new URLSearchParams(String(posts(fn)[0][1]?.body))
    expect(Object.fromEntries(body)).toEqual({
      code: 'CENG',
      name: 'Bilgisayar Mühendisliği',
      faculty: 'Mühendislik',
      description: 'Lisans',
    })
  })

  it('shows an empty state instead of charts when there are no applications', async () => {
    mockApi()
    render(<AdminPage />)
    expect(await screen.findAllByText('Henüz başvuru yok.')).not.toHaveLength(0)
  })

  it('shows the server error text when an action fails', async () => {
    const fn = vi.fn(async (_u: string, init?: RequestInit) =>
      init?.method === 'POST'
        ? new Response('{"error":"Kendi hesabınızı silemezsiniz."}', { status: 400 })
        : new Response(JSON.stringify(data()), { status: 200 }),
    )
    vi.stubGlobal('fetch', fn)
    render(<AdminPage />)
    await openTab('Kullanıcılar')
    await userEvent.click(await screen.findByRole('button', { name: 'Doğrula: Bora Öğrenci' }))
    expect(await screen.findByText('Kendi hesabınızı silemezsiniz.')).toBeTruthy()
  })
})

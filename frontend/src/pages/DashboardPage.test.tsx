import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DashboardPage } from './DashboardPage'
import type { DashboardData, Role } from '@/lib/types'

function payload(role: Role, over: Partial<DashboardData> = {}): DashboardData {
  return {
    user: { id: 7, name: 'Ada Lovelace', email: 'ada@example.com', role },
    roleProfile: null,
    myApplications: [],
    myJobPostings: [],
    availableMentors: [],
    mentorshipRequests: [],
    recentAnnouncements: [],
    ...over,
  }
}

function mockApi(dashboard: DashboardData, admin?: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const body = url.includes('/api/panel/admin') ? admin : dashboard
      return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }),
  )
}

beforeEach(() => vi.unstubAllGlobals())
afterEach(cleanup)

describe('DashboardPage', () => {
  it.each([
    ['student', 'Öğrenci Paneli'],
    ['alumni', 'Mezun Paneli'],
    ['academic_staff', 'Akademik Personel Paneli'],
  ] as const)('shows the %s title', async (role, title) => {
    mockApi(payload(role))
    render(<DashboardPage />)
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeTruthy()
  })

  it('admin loads /api/panel/admin and shows the admin title', async () => {
    mockApi(payload('admin'), {
      user: { id: 7, name: 'Ada', email: 'a@b.c', role: 'admin' },
      users: [],
      departments: [],
      announcements: [],
      jobPostings: [],
      applications: [{ id: 1, status: 'pending', created_at: '2026-01-01T00:00:00Z' }],
    })
    render(<DashboardPage />)
    expect(await screen.findByRole('heading', { level: 1, name: 'Yönetici Paneli' })).toBeTruthy()
    expect(await screen.findByText('Admin Paneline Git')).toBeTruthy()
    const fetchMock = vi.mocked(fetch)
    expect(fetchMock.mock.calls.some(([u]) => String(u).includes('/api/panel/admin'))).toBe(true)
  })

  it('shows a notice when roleProfile is null', async () => {
    mockApi(payload('student'))
    render(<DashboardPage />)
    expect(await screen.findByText('Rol profili tanımlanmamış')).toBeTruthy()
  })

  it('renders markup in messages as plain text', async () => {
    mockApi(
      payload('student', {
        mentorshipRequests: [{ id: 1, status: 'pending', request_message: '<b>x</b>', mentor_name: 'Ayşe', mentor_company: null }],
      }),
    )
    const { container } = render(<DashboardPage />)
    const message = await screen.findByText('<b>x</b>')
    expect(message.className).toContain('whitespace-normal')
    expect(container.querySelector('b')).toBeNull()
  })

  it('shows an error state with retry when loading fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{"error":"Sunucu hatası"}', { status: 500 })))
    render(<DashboardPage />)
    expect(await screen.findByRole('button', { name: 'Tekrar dene' })).toBeTruthy()
  })
})

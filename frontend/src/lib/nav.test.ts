import { describe, expect, it } from 'vitest'
import { navFor } from './nav'

describe('navFor', () => {
  it('student gets own applications link', () => {
    const items = navFor('student', 7)
    expect(items.find((i) => i.key === 'applications')?.href).toBe('/users/7/applications')
  })
  it('alumni gets own job postings link', () => {
    expect(navFor('alumni', 4).find((i) => i.key === 'my-jobs')?.href).toBe('/users/4/job-postings')
  })
  it('admin has the extra Admin Paneli item last', () => {
    const items = navFor('admin', 1)
    expect(items[items.length - 1]).toEqual({ key: 'admin', label: 'Admin Paneli', href: '/admin' })
    expect(navFor('academic_staff', 1).some((i) => i.key === 'admin')).toBe(false)
  })
  it('signed-in roles get Mesajlar, guests do not', () => {
    for (const role of ['student', 'alumni', 'academic_staff', 'admin']) {
      expect(navFor(role, 1).find((i) => i.key === 'messages')?.href).toBe('/mesajlar')
    }
    expect(navFor(undefined).some((i) => i.key === 'messages')).toBe(false)
  })
  it('unknown role falls back to guest items', () => {
    expect(navFor(undefined).map((i) => i.key)).toEqual(['home', 'departments', 'job-postings', 'announcements', 'about'])
  })
})

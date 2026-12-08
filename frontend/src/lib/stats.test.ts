import { describe, expect, it } from 'vitest'
import { countByMonth, countByStatus } from './stats'

describe('stats', () => {
  it('countByStatus of empty list is empty', () => {
    expect(countByStatus([])).toEqual([])
  })

  it('countByStatus counts each status', () => {
    const apps = [{ status: 'pending' }, { status: 'accepted' }, { status: 'pending' }]
    expect(countByStatus(apps)).toEqual([
      { status: 'pending', count: 2 },
      { status: 'accepted', count: 1 },
    ])
  })

  it('countByMonth is empty for empty list', () => {
    expect(countByMonth([])).toEqual([])
  })

  it('countByMonth sorts oldest to newest', () => {
    const apps = [
      { created_at: '2026-11-03T10:00:00.000Z' },
      { created_at: '2026-09-15T10:00:00.000Z' },
      { created_at: '2026-11-20T10:00:00.000Z' },
    ]
    expect(countByMonth(apps)).toEqual([
      { month: '2026-09', count: 1 },
      { month: '2026-11', count: 2 },
    ])
  })

  it('countByMonth ignores invalid dates', () => {
    expect(countByMonth([{ created_at: 'nope' }, { created_at: null }])).toEqual([])
  })
})

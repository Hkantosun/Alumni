import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AppShell } from './AppShell'
import { DataTable } from './DataTable'
import { StateBlock } from './StateBlock'
import { StatusBadge } from './StatusBadge'

afterEach(cleanup)

type Row = { id: number; name: string }
const rows: Row[] = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, name: i === 3 ? 'İpek Yılmaz' : `Kişi ${i + 1}` }))
const columns = [
  { key: 'id', header: 'No' },
  { key: 'name', header: 'Ad' },
]

describe('DataTable', () => {
  it('renders a real table with 10 rows per page and paginates', () => {
    render(<DataTable caption="Kişiler" columns={columns} rows={rows} searchKeys={['name']} />)
    expect(screen.getByRole('table', { name: 'Kişiler' })).toBeTruthy()
    expect(screen.getAllByRole('row')).toHaveLength(11)
    fireEvent.click(screen.getByRole('button', { name: 'Sonraki' }))
    expect(screen.getByText('11–20 / 25')).toBeTruthy()
  })
  it('filters with Turkish-aware search and shows empty text', () => {
    render(<DataTable caption="Kişiler" columns={columns} rows={rows} searchKeys={['name']} />)
    const box = screen.getByRole('searchbox')
    fireEvent.change(box, { target: { value: 'ipek' } })
    expect(screen.getByText('İpek Yılmaz')).toBeTruthy()
    fireEvent.change(box, { target: { value: 'IPEK' } })
    expect(screen.queryByText('İpek Yılmaz')).toBeNull()
    fireEvent.change(box, { target: { value: 'zzz' } })
    expect(screen.getByText('Aramanızla eşleşen kayıt yok.')).toBeTruthy()
  })
  it('shows emptyText for no rows', () => {
    render(<DataTable caption="Boş" columns={columns} rows={[]} emptyText="Kayıt yok" />)
    expect(screen.getByText('Kayıt yok')).toBeTruthy()
  })
  it('escapes markup in cells', () => {
    render(<DataTable caption="X" columns={columns} rows={[{ id: 1, name: '<b>x</b>' }]} />)
    expect(screen.getByText('<b>x</b>')).toBeTruthy()
  })
})

describe('StatusBadge and StateBlock', () => {
  it('shows Turkish labels for under_review and withdrawn', () => {
    render(<><StatusBadge status="under_review" /><StatusBadge status="withdrawn" /></>)
    expect(screen.getByText('İnceleniyor')).toBeTruthy()
    expect(screen.getByText('Geri Çekildi')).toBeTruthy()
  })

  it('badge shows text', () => {
    render(<StatusBadge status="accepted" />)
    expect(screen.getByText('Kabul Edildi')).toBeTruthy()
  })
  it('error state is an alert', () => {
    render(<StateBlock state="error" />)
    expect(screen.getByRole('alert').textContent).toContain('yüklenemedi')
  })
})

describe('AppShell', () => {
  it('marks the active nav item, links ShitUI and has a logout form', () => {
    render(
      <AppShell title="Panelim" activeKey="admin" user={{ id: 1, name: 'Ada', email: 'a@b.c', role: 'admin' }}>
        <p>içerik</p>
      </AppShell>,
    )
    const nav = screen.getAllByRole('navigation', { name: 'Ana menü' })[0]
    const current = within(nav).getByRole('link', { current: 'page' })
    expect(current.getAttribute('href')).toBe('/admin')
    expect(within(nav).queryByRole('link', { name: 'Panelim' })).toBeNull()
    expect(within(nav).getByRole('link', { name: 'Admin Paneli' }).getAttribute('href')).toBe('/admin')
    expect(screen.getByRole('link', { name: 'ShitUI' }).getAttribute('href')).toBe('https://shitui.in')
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Panelim')
    const logout = screen.getAllByRole('button', { name: 'Çıkış Yap' })[0]
    expect(logout.closest('form')?.getAttribute('method')?.toUpperCase()).toBe('POST')
  })
})

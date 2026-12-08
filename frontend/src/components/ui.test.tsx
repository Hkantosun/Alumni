import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { Tabs, TabsList, TabsPanel, TabsTab } from './ui/tabs'
import { Tooltip } from './ui/tooltip'

afterEach(cleanup)

function Demo() {
  return (
    <Tabs defaultValue="a">
      <TabsList aria-label="Bölümler">
        <TabsTab value="a">Kullanıcılar</TabsTab>
        <TabsTab value="b">Bölümler</TabsTab>
        <TabsTab value="c">Duyurular</TabsTab>
      </TabsList>
      <TabsPanel value="a">Panel A</TabsPanel>
      <TabsPanel value="b">Panel B</TabsPanel>
      <TabsPanel value="c">Panel C</TabsPanel>
    </Tabs>
  )
}

describe('Tabs (ShitUI animated-tab adapted)', () => {
  it('has tablist/tab/tabpanel semantics linked by aria', () => {
    render(<Demo />)
    expect(screen.getByRole('tablist', { name: 'Bölümler' })).toBeTruthy()
    const tabs = screen.getAllByRole('tab')
    expect(tabs).toHaveLength(3)
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
    expect(tabs[1].getAttribute('aria-selected')).toBe('false')
    const panel = screen.getByRole('tabpanel')
    expect(panel.textContent).toBe('Panel A')
    expect(tabs[0].getAttribute('aria-controls')).toBe(panel.id)
    expect(panel.getAttribute('aria-labelledby')).toBe(tabs[0].id)
  })

  it('arrow keys move focus and Enter selects', async () => {
    render(<Demo />)
    const tabs = screen.getAllByRole('tab')
    await userEvent.click(tabs[0])
    await userEvent.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(tabs[1])
    await userEvent.keyboard('{Enter}')
    expect(tabs[1].getAttribute('aria-selected')).toBe('true')
    expect(screen.getByRole('tabpanel').textContent).toBe('Panel B')
  })

  it('click switches tab and the indicator follows the active tab only', () => {
    render(<Demo />)
    const tabs = screen.getAllByRole('tab')
    fireEvent.click(tabs[2])
    expect(tabs[2].getAttribute('aria-selected')).toBe('true')
    expect(tabs[2].querySelector('span[aria-hidden="true"]')).toBeTruthy()
    expect(tabs[0].querySelector('span[aria-hidden="true"]')).toBeNull()
  })
})

describe('Tooltip (ShitUI liquid-tooltip adapted)', () => {
  it('opens on keyboard focus', async () => {
    render(
      <Tooltip text="Yardım metni">
        <button>?</button>
      </Tooltip>,
    )
    await act(async () => screen.getByRole('button', { name: '?' }).focus())
    expect(await screen.findByText('Yardım metni')).toBeTruthy()
  })
})

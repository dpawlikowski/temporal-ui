import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { Temporal } from '@js-temporal/polyfill'
import { DatePickerExample } from './DatePickerExample'

const MARCH_15 = Temporal.PlainDate.from('2024-03-15')
const DAY_HEADERS = 7
const DAYS_IN_GRID = 42 // 6 weeks × 7 days

afterEach(cleanup)

/** Finds a day cell by its full accessible label, e.g. "March 20, 2024". */
function dayCell(date: Temporal.PlainDate): HTMLElement {
  return screen.getByRole('gridcell', {
    name: date.toLocaleString('en-US', { dateStyle: 'long' }),
  })
}

describe('<DatePickerExample>', () => {
  it('renders an accessible calendar grid for the selected month', () => {
    render(<DatePickerExample value={MARCH_15} />)

    expect(screen.getByRole('grid').getAttribute('aria-label')).toContain('March')
    expect(screen.getByText('March 2024')).toBeTruthy()
    expect(screen.getAllByRole('columnheader')).toHaveLength(DAY_HEADERS)
    expect(screen.getAllByRole('gridcell')).toHaveLength(DAYS_IN_GRID)
  })

  it('marks the selected day with aria-pressed', () => {
    render(<DatePickerExample value={MARCH_15} />)
    expect(dayCell(MARCH_15).getAttribute('aria-pressed')).toBe('true')
    expect(dayCell(MARCH_15.add({ days: 1 })).getAttribute('aria-pressed')).toBe('false')
  })

  it('calls onChange with the clicked date', () => {
    const onChange = vi.fn()
    render(<DatePickerExample value={MARCH_15} onChange={onChange} />)

    fireEvent.click(dayCell(Temporal.PlainDate.from('2024-03-20')))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(Temporal.PlainDate.from('2024-03-20'))
  })

  it('navigates between months with the header buttons', () => {
    render(<DatePickerExample value={MARCH_15} />)

    fireEvent.click(screen.getByRole('button', { name: 'Next month' }))
    expect(screen.getByText('April 2024')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Previous month' }))
    fireEvent.click(screen.getByRole('button', { name: 'Previous month' }))
    expect(screen.getByText('February 2024')).toBeTruthy()
  })

  it('selects the focused date via the keyboard (ArrowRight then Enter)', () => {
    const onChange = vi.fn()
    render(<DatePickerExample value={MARCH_15} onChange={onChange} />)

    const grid = screen.getByRole('grid')
    fireEvent.keyDown(grid, { key: 'ArrowRight' })
    fireEvent.keyDown(grid, { key: 'Enter' })

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(Temporal.PlainDate.from('2024-03-16'))
  })

  it('does not select a disabled date', () => {
    const onChange = vi.fn()
    const disabled = Temporal.PlainDate.from('2024-03-20')
    render(<DatePickerExample value={MARCH_15} onChange={onChange} disabled={[disabled]} />)

    const cell = dayCell(disabled)
    expect(cell.getAttribute('aria-disabled')).toBe('true')

    fireEvent.click(cell)
    expect(onChange).not.toHaveBeenCalled()
  })
})

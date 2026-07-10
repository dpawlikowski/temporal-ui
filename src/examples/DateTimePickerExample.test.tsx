import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react'
import { Temporal } from '@js-temporal/polyfill'
import { DateTimePickerExample } from './DateTimePickerExample'

const MARCH_15_AT_10 = Temporal.PlainDateTime.from('2024-03-15T10:00')

afterEach(cleanup)

/** Day cells expose a stable `day-<ISO>` id via the hook's prop getters. */
function dayCell(container: HTMLElement, isoDate: string): HTMLElement {
  const cell = container.querySelector<HTMLElement>(`#day-${isoDate}`)
  if (!cell) throw new Error(`No day cell for ${isoDate}`)
  return cell
}

describe('<DateTimePickerExample>', () => {
  it('shows the controlled date-time as HH:MM', () => {
    render(<DateTimePickerExample value={MARCH_15_AT_10} />)
    expect(screen.getByText('10:00')).toBeTruthy()
  })

  it('keeps the time of day when a new date is picked', () => {
    const onChange = vi.fn()
    const { container } = render(
      <DateTimePickerExample value={MARCH_15_AT_10} onChange={onChange} />,
    )

    fireEvent.click(dayCell(container, '2024-03-20'))

    expect(onChange).toHaveBeenCalledWith(Temporal.PlainDateTime.from('2024-03-20T10:00'))
  })

  it('keeps the date when the hour is changed', () => {
    const onChange = vi.fn()
    render(<DateTimePickerExample value={MARCH_15_AT_10} onChange={onChange} />)

    // The HH column lists hours 00–23; pick 13.
    const hourColumn = screen.getByText('HH').parentElement as HTMLElement
    fireEvent.click(within(hourColumn).getByText('13'))

    expect(onChange).toHaveBeenCalledWith(Temporal.PlainDateTime.from('2024-03-15T13:00'))
  })
})

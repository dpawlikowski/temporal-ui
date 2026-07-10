import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { Temporal } from '@js-temporal/polyfill'
import { DateRangePickerExample } from './DateRangePickerExample'

const march = (day: number) => Temporal.PlainDate.from({ year: 2024, month: 3, day })

afterEach(cleanup)

function dayCell(date: Temporal.PlainDate): HTMLElement {
  return screen.getByRole('gridcell', {
    name: date.toLocaleString('en-US', { dateStyle: 'long' }),
  })
}

describe('<DateRangePickerExample>', () => {
  it('renders both range endpoints in the summary', () => {
    render(<DateRangePickerExample value={{ start: march(10), end: march(15) }} />)
    expect(screen.getByText('From:')).toBeTruthy()
    expect(screen.getByText('To:')).toBeTruthy()
    expect(screen.getAllByText(/3\/(10|15)\/2024/)).toHaveLength(2)
  })

  it('closes the range on the second click, ordering the endpoints', () => {
    const onChange = vi.fn()
    render(<DateRangePickerExample value={{ start: march(10), end: null }} onChange={onChange} />)

    // Start is already 2024-03-10; clicking an earlier day swaps the endpoints.
    fireEvent.click(dayCell(march(5)))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith({ start: march(5), end: march(10) })
  })

  it('starts a fresh range when both endpoints are already set', () => {
    const onChange = vi.fn()
    render(
      <DateRangePickerExample value={{ start: march(10), end: march(15) }} onChange={onChange} />,
    )

    fireEvent.click(dayCell(march(20)))

    expect(onChange).toHaveBeenCalledWith({ start: march(20), end: null })
  })
})

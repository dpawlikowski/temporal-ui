import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react'
import { Temporal } from '@js-temporal/polyfill'
import { TimePickerExample } from './TimePickerExample'

const NOON = Temporal.PlainTime.from({ hour: 12, minute: 30, second: 0 })

afterEach(cleanup)

/** The quick-select grid immediately following a labelled section (e.g. "Quick hour"). */
function quickGrid(label: string): HTMLElement {
  return screen.getByText(label).nextElementSibling as HTMLElement
}

describe('<TimePickerExample>', () => {
  it('shows a placeholder until a time is chosen', () => {
    render(<TimePickerExample />)
    expect(screen.getByText('––:––:––')).toBeTruthy()
  })

  it('renders the controlled time as HH:MM:SS', () => {
    render(<TimePickerExample value={NOON} />)
    expect(screen.getByText('12:30:00')).toBeTruthy()
  })

  it('increments the hour when the up spinner is pressed', () => {
    const onChange = vi.fn()
    render(<TimePickerExample value={NOON} onChange={onChange} />)

    // The hour column is the first spinner group; its up-arrow is the first ▲.
    const [hourUp] = screen.getAllByRole('button', { name: '▲' })
    fireEvent.click(hourUp as HTMLElement)

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(Temporal.PlainTime.from('13:30:00'))
  })

  it('selects an hour from the quick-select grid', () => {
    const onChange = vi.fn()
    render(<TimePickerExample value={NOON} onChange={onChange} />)

    fireEvent.click(within(quickGrid('Quick hour')).getByText('09'))

    expect(onChange).toHaveBeenCalledWith(Temporal.PlainTime.from('09:30:00'))
  })

  it('limits the minute quick-grid to the configured step', () => {
    render(<TimePickerExample minuteStep={15} />)
    const minutes = quickGrid('Quick minute')

    // A 15-minute step yields exactly 4 options: 00, 15, 30, 45.
    expect(within(minutes).getByText('15')).toBeTruthy()
    expect(within(minutes).getByText('45')).toBeTruthy()
    expect(within(minutes).queryByText('20')).toBeNull()
  })

  it('renders a 12-hour clock face when hourCycle is 12', () => {
    render(<TimePickerExample hourCycle={12} />)
    const hours = quickGrid('Quick hour')

    // A 12-hour clock exposes hours 1–12, so "00" is never offered.
    expect(within(hours).queryByText('00')).toBeNull()
    expect(within(hours).getByText('12')).toBeTruthy()
  })
})

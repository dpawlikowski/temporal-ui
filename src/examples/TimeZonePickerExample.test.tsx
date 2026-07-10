import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react'
import { TimeZonePickerExample } from './TimeZonePickerExample'

afterEach(cleanup)

describe('<TimeZonePickerExample>', () => {
  it('renders a listbox of timezone options', () => {
    render(<TimeZonePickerExample />)
    const listbox = screen.getByRole('listbox', { name: 'Timezones' })
    expect(within(listbox).getAllByRole('option').length).toBeGreaterThan(0)
  })

  it('filters the list as the user types', () => {
    render(<TimeZonePickerExample />)
    const listbox = screen.getByRole('listbox', { name: 'Timezones' })
    const before = within(listbox).getAllByRole('option').length

    fireEvent.change(screen.getByRole('searchbox', { name: 'Filter timezones' }), {
      target: { value: 'Tokyo' },
    })

    const options = within(listbox).getAllByRole('option')
    expect(options.length).toBeLessThan(before)
    options.forEach((option) => expect(option.textContent).toContain('Tokyo'))
  })

  it('selects a zone on click and reflects it via aria-selected', () => {
    render(<TimeZonePickerExample />)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Filter timezones' }), {
      target: { value: 'Tokyo' },
    })
    const option = screen.getByRole('option', { name: /Tokyo/ })
    fireEvent.click(option)

    expect(option.getAttribute('aria-selected')).toBe('true')
  })
})

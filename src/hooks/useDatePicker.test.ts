import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { Temporal } from '@js-temporal/polyfill'
import { useDatePicker } from './useDatePicker'

const TODAY = Temporal.PlainDate.from('2024-03-15')

describe('useDatePicker', () => {
  it('starts with null selection', () => {
    const { result } = renderHook(() => useDatePicker({ now: TODAY }))
    expect(result.current.selected).toBeNull()
  })

  it('respects defaultValue', () => {
    const def = Temporal.PlainDate.from('2024-03-10')
    const { result } = renderHook(() => useDatePicker({ defaultValue: def, now: TODAY }))
    expect(result.current.selected?.toString()).toBe('2024-03-10')
  })

  it('selects a date (uncontrolled)', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useDatePicker({ onChange, now: TODAY }))
    act(() => result.current.select(Temporal.PlainDate.from('2024-03-20')))
    expect(result.current.selected?.toString()).toBe('2024-03-20')
    expect(onChange).toHaveBeenCalledWith(Temporal.PlainDate.from('2024-03-20'))
  })

  it('does not select disabled date', () => {
    const onChange = vi.fn()
    const disabledDate = Temporal.PlainDate.from('2024-03-20')
    const { result } = renderHook(() =>
      useDatePicker({ onChange, disabled: [disabledDate], now: TODAY }),
    )
    act(() => result.current.select(disabledDate))
    expect(result.current.selected).toBeNull()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('does not select date before min', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() =>
      useDatePicker({ onChange, min: TODAY, now: TODAY }),
    )
    act(() => result.current.select(Temporal.PlainDate.from('2024-03-10')))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('navigates months', () => {
    const { result } = renderHook(() => useDatePicker({ now: TODAY }))
    expect(result.current.month.toString()).toBe('2024-03')
    act(() => result.current.goToNextMonth())
    expect(result.current.month.toString()).toBe('2024-04')
    act(() => result.current.goToPrevMonth())
    expect(result.current.month.toString()).toBe('2024-03')
  })

  it('goToMonth navigates directly', () => {
    const { result } = renderHook(() => useDatePicker({ now: TODAY }))
    act(() => result.current.goToMonth(Temporal.PlainYearMonth.from('2025-01')))
    expect(result.current.month.toString()).toBe('2025-01')
  })

  it('isToday returns true for today', () => {
    const { result } = renderHook(() => useDatePicker({ now: TODAY }))
    expect(result.current.isToday(TODAY)).toBe(true)
    expect(result.current.isToday(TODAY.add({ days: 1 }))).toBe(false)
  })

  it('isOutsideMonth returns true for days outside current view', () => {
    const { result } = renderHook(() => useDatePicker({ now: TODAY }))
    // Feb 29 2024 is outside March 2024
    expect(result.current.isOutsideMonth(Temporal.PlainDate.from('2024-02-29'))).toBe(true)
    expect(result.current.isOutsideMonth(TODAY)).toBe(false)
  })

  it('weeks grid is always 6x7', () => {
    const { result } = renderHook(() => useDatePicker({ now: TODAY }))
    expect(result.current.weeks).toHaveLength(6)
    result.current.weeks.forEach((w) => expect(w).toHaveLength(7))
  })

  it('controlled mode does not change internal state', () => {
    const onChange = vi.fn()
    const controlled = Temporal.PlainDate.from('2024-03-01')
    const { result } = renderHook(() =>
      useDatePicker({ value: controlled, onChange, now: TODAY }),
    )
    act(() => result.current.select(Temporal.PlainDate.from('2024-03-20')))
    // still controlled value
    expect(result.current.selected?.toString()).toBe('2024-03-01')
    expect(onChange).toHaveBeenCalled()
  })

  it('handles February leap year correctly (no month length bugs)', () => {
    const feb = Temporal.PlainDate.from('2024-02-01')
    const { result } = renderHook(() =>
      useDatePicker({ now: Temporal.PlainYearMonth.from('2024-02').toPlainDate({ day: 1 }) }),
    )
    act(() => result.current.goToMonth(feb.toPlainYearMonth()))
    // Feb 2024 has 29 days — grid should include Feb 29
    const allDays = result.current.weeks.flat()
    const feb29 = allDays.find((d) => d.toString() === '2024-02-29')
    expect(feb29).toBeDefined()
  })
})

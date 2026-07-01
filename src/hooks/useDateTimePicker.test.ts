import type React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { Temporal } from '@js-temporal/polyfill'
import { useDateTimePicker } from './useDateTimePicker'

const NOW = Temporal.PlainDate.from('2024-03-15')
const d = (s: string) => Temporal.PlainDate.from(s)
const dt = (s: string) => Temporal.PlainDateTime.from(s)

describe('useDateTimePicker', () => {
  it('starts with null selection', () => {
    const { result } = renderHook(() => useDateTimePicker({ now: NOW }))
    expect(result.current.selected).toBeNull()
  })

  it('respects defaultValue', () => {
    const { result } = renderHook(() =>
      useDateTimePicker({ defaultValue: dt('2024-03-10T09:30:00'), now: NOW }),
    )
    expect(result.current.selected?.toString()).toBe('2024-03-10T09:30:00')
  })

  it('selectDate sets date while preserving existing time', () => {
    const { result } = renderHook(() =>
      useDateTimePicker({ defaultValue: dt('2024-03-10T14:30:00'), now: NOW }),
    )
    act(() => result.current.selectDate(d('2024-03-20')))
    expect(result.current.selected?.toString()).toBe('2024-03-20T14:30:00')
  })

  it('selectDate on empty selection defaults time to 00:00:00', () => {
    const { result } = renderHook(() => useDateTimePicker({ now: NOW }))
    act(() => result.current.selectDate(d('2024-03-20')))
    expect(result.current.selected?.hour).toBe(0)
    expect(result.current.selected?.minute).toBe(0)
  })

  it('setHour changes hour preserving date and minute', () => {
    const { result } = renderHook(() =>
      useDateTimePicker({ defaultValue: dt('2024-03-10T09:30:00'), now: NOW }),
    )
    act(() => result.current.setHour(16))
    expect(result.current.selected?.hour).toBe(16)
    expect(result.current.selected?.minute).toBe(30)
    expect(result.current.selected?.toString().startsWith('2024-03-10')).toBe(true)
  })

  it('setMinute snaps to minuteStep', () => {
    const { result } = renderHook(() =>
      useDateTimePicker({ defaultValue: dt('2024-03-10T09:00:00'), now: NOW, minuteStep: 15 }),
    )
    act(() => result.current.setMinute(17)) // nearest step = 15
    expect(result.current.selected?.minute).toBe(15)
  })

  it('setSecond changes second', () => {
    const { result } = renderHook(() =>
      useDateTimePicker({ defaultValue: dt('2024-03-10T09:30:00'), now: NOW }),
    )
    act(() => result.current.setSecond(45))
    expect(result.current.selected?.second).toBe(45)
  })

  it('calls onChange on selectDate', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useDateTimePicker({ onChange, now: NOW }))
    act(() => result.current.selectDate(d('2024-03-20')))
    expect(onChange).toHaveBeenCalledOnce()
    expect(onChange.mock.calls[0]?.[0]).toBeInstanceOf(Temporal.PlainDateTime)
  })

  it('does not select disabled date', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() =>
      useDateTimePicker({ onChange, disabled: [d('2024-03-20')], now: NOW }),
    )
    act(() => result.current.selectDate(d('2024-03-20')))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('navigates months', () => {
    const { result } = renderHook(() => useDateTimePicker({ now: NOW }))
    act(() => result.current.goToNextMonth())
    expect(result.current.month.toString()).toBe('2024-04')
  })

  it('select sets a full PlainDateTime directly', () => {
    const { result } = renderHook(() => useDateTimePicker({ now: NOW }))
    const target = dt('2024-06-21T18:45:00')
    act(() => result.current.select(target))
    expect(result.current.selected?.toString()).toBe('2024-06-21T18:45:00')
  })

  it('controlled mode does not change internal state', () => {
    const onChange = vi.fn()
    const controlled = dt('2024-03-01T10:00:00')
    const { result } = renderHook(() =>
      useDateTimePicker({ value: controlled, onChange, now: NOW }),
    )
    act(() => result.current.selectDate(d('2024-03-20')))
    expect(result.current.selected?.toString()).toBe('2024-03-01T10:00:00')
    expect(onChange).toHaveBeenCalled()
  })

  it('arrow key navigation moves keyboard focus', () => {
    const { result } = renderHook(() => useDateTimePicker({ now: NOW }))
    expect(result.current.focused.toString()).toBe('2024-03-15')
    const gridProps = result.current.getGridProps()
    act(() =>
      gridProps.onKeyDown({ key: 'ArrowDown', preventDefault: () => {} } as React.KeyboardEvent),
    )
    expect(result.current.focused.toString()).toBe('2024-03-22')
  })

  it('Enter key selects the focused date, preserving existing time', () => {
    const { result } = renderHook(() =>
      useDateTimePicker({ defaultValue: dt('2024-03-15T09:30:00'), now: NOW }),
    )
    act(() => result.current.setFocused(d('2024-03-20')))
    const gridProps = result.current.getGridProps()
    act(() =>
      gridProps.onKeyDown({ key: 'Enter', preventDefault: () => {} } as React.KeyboardEvent),
    )
    expect(result.current.selected?.toString()).toBe('2024-03-20T09:30:00')
  })
})

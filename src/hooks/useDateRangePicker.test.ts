import type React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { Temporal } from '@js-temporal/polyfill'
import { useDateRangePicker } from './useDateRangePicker'

const NOW = Temporal.PlainDate.from('2024-03-15')
const d = (s: string) => Temporal.PlainDate.from(s)

describe('useDateRangePicker', () => {
  it('starts with empty range', () => {
    const { result } = renderHook(() => useDateRangePicker({ now: NOW }))
    expect(result.current.range.start).toBeNull()
    expect(result.current.range.end).toBeNull()
  })

  it('first click sets start', () => {
    const { result } = renderHook(() => useDateRangePicker({ now: NOW }))
    act(() => result.current.select(d('2024-03-10')))
    expect(result.current.range.start?.toString()).toBe('2024-03-10')
    expect(result.current.range.end).toBeNull()
  })

  it('second click sets end', () => {
    const { result } = renderHook(() => useDateRangePicker({ now: NOW }))
    act(() => result.current.select(d('2024-03-10')))
    act(() => result.current.select(d('2024-03-20')))
    expect(result.current.range.start?.toString()).toBe('2024-03-10')
    expect(result.current.range.end?.toString()).toBe('2024-03-20')
  })

  it('clicking before start swaps start/end', () => {
    const { result } = renderHook(() => useDateRangePicker({ now: NOW }))
    act(() => result.current.select(d('2024-03-15')))
    act(() => result.current.select(d('2024-03-05')))
    expect(result.current.range.start?.toString()).toBe('2024-03-05')
    expect(result.current.range.end?.toString()).toBe('2024-03-15')
  })

  it('third click resets selection', () => {
    const { result } = renderHook(() => useDateRangePicker({ now: NOW }))
    act(() => result.current.select(d('2024-03-10')))
    act(() => result.current.select(d('2024-03-20')))
    act(() => result.current.select(d('2024-03-25')))
    expect(result.current.range.start?.toString()).toBe('2024-03-25')
    expect(result.current.range.end).toBeNull()
  })

  it('isInRange returns true for days between start and end', () => {
    const { result } = renderHook(() => useDateRangePicker({ now: NOW }))
    act(() => result.current.select(d('2024-03-10')))
    act(() => result.current.select(d('2024-03-20')))
    expect(result.current.isInRange(d('2024-03-15'))).toBe(true)
    expect(result.current.isInRange(d('2024-03-10'))).toBe(false) // start is not "in" range
    expect(result.current.isInRange(d('2024-03-25'))).toBe(false)
  })

  it('calls onChange with new range', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useDateRangePicker({ onChange, now: NOW }))
    act(() => result.current.select(d('2024-03-10')))
    expect(onChange).toHaveBeenCalledWith({ start: d('2024-03-10'), end: null })
  })

  it('does not select disabled date', () => {
    const { result } = renderHook(() =>
      useDateRangePicker({ disabled: [d('2024-03-15')], now: NOW }),
    )
    act(() => result.current.select(d('2024-03-15')))
    expect(result.current.range.start).toBeNull()
  })

  it('isInHoverPreview highlights the would-be range while only start is picked', () => {
    const { result } = renderHook(() => useDateRangePicker({ now: NOW }))
    act(() => result.current.select(d('2024-03-10')))
    act(() => result.current.onDateHover(d('2024-03-20')))
    expect(result.current.isInHoverPreview(d('2024-03-15'))).toBe(true)
    expect(result.current.isInHoverPreview(d('2024-03-10'))).toBe(false)
    expect(result.current.isInHoverPreview(d('2024-03-25'))).toBe(false)
  })

  it('isInHoverPreview handles hovering before start (reversed range)', () => {
    const { result } = renderHook(() => useDateRangePicker({ now: NOW }))
    act(() => result.current.select(d('2024-03-10')))
    act(() => result.current.onDateHover(d('2024-03-01')))
    expect(result.current.isInHoverPreview(d('2024-03-05'))).toBe(true)
  })

  it('isInHoverPreview is false once range is complete', () => {
    const { result } = renderHook(() => useDateRangePicker({ now: NOW }))
    act(() => result.current.select(d('2024-03-10')))
    act(() => result.current.select(d('2024-03-20')))
    act(() => result.current.onDateHover(d('2024-03-25')))
    expect(result.current.isInHoverPreview(d('2024-03-22'))).toBe(false)
  })

  it('arrow key navigation moves focus and wraps into adjacent months', () => {
    const { result } = renderHook(() => useDateRangePicker({ now: NOW }))
    expect(result.current.focused.toString()).toBe('2024-03-15')
    const gridProps = result.current.getGridProps()
    act(() =>
      gridProps.onKeyDown({
        key: 'ArrowRight',
        preventDefault: () => {},
      } as React.KeyboardEvent),
    )
    expect(result.current.focused.toString()).toBe('2024-03-16')
  })

  it('Enter key selects the focused date', () => {
    const { result } = renderHook(() => useDateRangePicker({ now: NOW }))
    const gridProps = result.current.getGridProps()
    act(() =>
      gridProps.onKeyDown({ key: 'Enter', preventDefault: () => {} } as React.KeyboardEvent),
    )
    expect(result.current.range.start?.toString()).toBe('2024-03-15')
  })
})

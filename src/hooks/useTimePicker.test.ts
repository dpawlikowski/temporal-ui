import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { Temporal } from '@js-temporal/polyfill'
import { useTimePicker } from './useTimePicker'

describe('useTimePicker', () => {
  it('starts with null selection', () => {
    const { result } = renderHook(() => useTimePicker())
    expect(result.current.selected).toBeNull()
  })

  it('selects a time', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useTimePicker({ onChange }))
    const time = Temporal.PlainTime.from({ hour: 14, minute: 30 })
    act(() => result.current.select(time))
    expect(result.current.selected?.toString()).toBe('14:30:00')
    expect(onChange).toHaveBeenCalledWith(time)
  })

  it('setHour changes hour', () => {
    const time = Temporal.PlainTime.from({ hour: 10, minute: 30 })
    const { result } = renderHook(() => useTimePicker({ defaultValue: time }))
    act(() => result.current.setHour(16))
    expect(result.current.selected?.hour).toBe(16)
    expect(result.current.selected?.minute).toBe(30) // minute preserved
  })

  it('setMinute changes minute', () => {
    const time = Temporal.PlainTime.from({ hour: 10, minute: 30 })
    const { result } = renderHook(() => useTimePicker({ defaultValue: time }))
    act(() => result.current.setMinute(45))
    expect(result.current.selected?.minute).toBe(45)
  })

  it('increment wraps around at midnight', () => {
    const time = Temporal.PlainTime.from({ hour: 23, minute: 0 })
    const { result } = renderHook(() => useTimePicker({ defaultValue: time }))
    act(() => result.current.increment('hour'))
    expect(result.current.selected?.hour).toBe(0) // wraps to 00:00
  })

  it('decrement wraps around', () => {
    const time = Temporal.PlainTime.from({ hour: 0, minute: 0 })
    const { result } = renderHook(() => useTimePicker({ defaultValue: time }))
    act(() => result.current.decrement('hour'))
    expect(result.current.selected?.hour).toBe(23)
  })

  it('hours list respects hourStep', () => {
    const { result } = renderHook(() => useTimePicker({ hourStep: 2 }))
    expect(result.current.hours).toEqual([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22])
  })

  it('minutes list respects minuteStep', () => {
    const { result } = renderHook(() => useTimePicker({ minuteStep: 15 }))
    expect(result.current.minutes).toEqual([0, 15, 30, 45])
  })

  it('hourCycle 12 generates 1–12', () => {
    const { result } = renderHook(() => useTimePicker({ hourCycle: 12 }))
    expect(result.current.hours[0]).toBe(1)
    expect(result.current.hours[result.current.hours.length - 1]).toBe(12)
  })
})

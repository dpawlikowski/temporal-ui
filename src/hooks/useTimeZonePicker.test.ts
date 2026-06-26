import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { Temporal } from '@js-temporal/polyfill'
import { useTimeZonePicker } from './useTimeZonePicker'

describe('useTimeZonePicker', () => {
  it('starts with null selection', () => {
    const { result } = renderHook(() => useTimeZonePicker())
    expect(result.current.selected).toBeNull()
    expect(result.current.currentDateTime).toBeNull()
  })

  it('respects defaultValue', () => {
    const { result } = renderHook(() =>
      useTimeZonePicker({ defaultValue: 'Europe/Warsaw' }),
    )
    expect(result.current.selected).toBe('Europe/Warsaw')
  })

  it('selects a timezone', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useTimeZonePicker({ onChange }))
    act(() => result.current.select('America/New_York'))
    expect(result.current.selected).toBe('America/New_York')
    expect(onChange).toHaveBeenCalledWith('America/New_York')
  })

  it('controlled mode does not change internal state', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() =>
      useTimeZonePicker({ value: 'Europe/London', onChange }),
    )
    act(() => result.current.select('Asia/Tokyo'))
    expect(result.current.selected).toBe('Europe/London')
    expect(onChange).toHaveBeenCalledWith('Asia/Tokyo')
  })

  it('zones list is non-empty and contains IANA zones', () => {
    const { result } = renderHook(() => useTimeZonePicker())
    expect(result.current.zones.length).toBeGreaterThan(100)
    expect(result.current.zones).toContain('America/New_York')
    expect(result.current.zones).toContain('Europe/London')
  })

  it('filter reduces zone list', () => {
    const { result } = renderHook(() =>
      useTimeZonePicker({ filter: (tz) => tz.startsWith('Europe/') }),
    )
    expect(result.current.zones.every((tz) => tz.startsWith('Europe/'))).toBe(true)
    expect(result.current.zones.length).toBeGreaterThan(0)
  })

  it('convert changes timezone of a ZonedDateTime', () => {
    const { result } = renderHook(() =>
      useTimeZonePicker({ defaultValue: 'Asia/Tokyo' }),
    )
    const utcInstant = Temporal.Instant.from('2024-03-15T12:00:00Z')
    const utcZdt = utcInstant.toZonedDateTimeISO('UTC')
    const tokyo = result.current.convert(utcZdt)
    expect(tokyo.timeZoneId).toBe('Asia/Tokyo')
    // UTC+9 → 21:00
    expect(tokyo.hour).toBe(21)
  })

  it('convert is identity when no zone selected', () => {
    const { result } = renderHook(() => useTimeZonePicker())
    const zdt = Temporal.Instant.from('2024-03-15T12:00:00Z').toZonedDateTimeISO('UTC')
    expect(result.current.convert(zdt).timeZoneId).toBe('UTC')
  })

  it('currentDateTime reflects sourceDateTime in selected zone', () => {
    const sourceDateTime = Temporal.Instant.from('2024-03-15T12:00:00Z').toZonedDateTimeISO('UTC')
    const { result } = renderHook(() =>
      useTimeZonePicker({ defaultValue: 'America/New_York', sourceDateTime }),
    )
    // UTC-4 (EDT) → 08:00
    expect(result.current.currentDateTime?.hour).toBe(8)
    expect(result.current.currentDateTime?.timeZoneId).toBe('America/New_York')
  })
})

import { describe, it, expect } from 'vitest'
import { Temporal } from '@js-temporal/polyfill'
import { getAllTimeZones, getUTCOffset, formatTimeZoneLabel } from './timezones'

describe('getAllTimeZones', () => {
  it('returns a non-empty list of IANA zones', () => {
    const zones = getAllTimeZones()
    expect(zones.length).toBeGreaterThan(100)
  })

  it('contains common zones', () => {
    const zones = getAllTimeZones()
    expect(zones).toContain('America/New_York')
    expect(zones).toContain('Europe/London')
    expect(zones).toContain('Asia/Tokyo')
  })

  it('is cached (same reference on second call)', () => {
    const a = getAllTimeZones()
    const b = getAllTimeZones()
    expect(a).toBe(b)
  })
})

describe('getUTCOffset', () => {
  it('returns UTC+00:00 for UTC zone', () => {
    const instant = Temporal.Instant.from('2024-01-15T12:00:00Z')
    expect(getUTCOffset('UTC', instant)).toBe('UTC+00:00')
  })

  it('returns correct offset for New York in winter (UTC-5)', () => {
    // January = EST = UTC-5
    const instant = Temporal.Instant.from('2024-01-15T12:00:00Z')
    expect(getUTCOffset('America/New_York', instant)).toBe('UTC-05:00')
  })

  it('returns correct offset for New York in summer (UTC-4)', () => {
    // July = EDT = UTC-4
    const instant = Temporal.Instant.from('2024-07-15T12:00:00Z')
    expect(getUTCOffset('America/New_York', instant)).toBe('UTC-04:00')
  })

  it('returns correct offset for Tokyo (UTC+9, no DST)', () => {
    const instant = Temporal.Instant.from('2024-06-15T12:00:00Z')
    expect(getUTCOffset('Asia/Tokyo', instant)).toBe('UTC+09:00')
  })

  it('returns correct offset for India (UTC+5:30)', () => {
    const instant = Temporal.Instant.from('2024-06-15T12:00:00Z')
    expect(getUTCOffset('Asia/Kolkata', instant)).toBe('UTC+05:30')
  })
})

describe('formatTimeZoneLabel', () => {
  it('replaces underscores with spaces', () => {
    const instant = Temporal.Instant.from('2024-01-15T12:00:00Z')
    // We test the label format, not the exact offset (DST-dependent)
    const label = formatTimeZoneLabel('America/New_York')
    expect(label).toMatch(/America\/New York/)
    expect(label).toMatch(/UTC/)
  })

  it('includes UTC offset in parentheses', () => {
    const label = formatTimeZoneLabel('UTC')
    expect(label).toMatch(/\(UTC/)
  })
})

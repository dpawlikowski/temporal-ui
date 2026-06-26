import { describe, it, expect } from 'vitest'
import { Temporal } from '@js-temporal/polyfill'
import { daysBetween, clampDate } from './duration'

const d = (s: string) => Temporal.PlainDate.from(s)

describe('daysBetween', () => {
  it('returns 0 for same date', () => {
    expect(daysBetween(d('2024-03-15'), d('2024-03-15'))).toBe(0)
  })

  it('returns positive for future date', () => {
    expect(daysBetween(d('2024-03-01'), d('2024-03-15'))).toBe(14)
  })

  it('returns negative for past date', () => {
    expect(daysBetween(d('2024-03-15'), d('2024-03-01'))).toBe(-14)
  })

  it('counts across month boundary', () => {
    expect(daysBetween(d('2024-01-31'), d('2024-03-01'))).toBe(30)
  })

  it('counts across year boundary', () => {
    expect(daysBetween(d('2023-12-31'), d('2024-01-01'))).toBe(1)
  })

  it('handles leap year Feb correctly', () => {
    // 2024 is a leap year: Feb has 29 days
    expect(daysBetween(d('2024-02-01'), d('2024-03-01'))).toBe(29)
    // 2023 is not: Feb has 28 days
    expect(daysBetween(d('2023-02-01'), d('2023-03-01'))).toBe(28)
  })
})

describe('clampDate', () => {
  const min = d('2024-03-01')
  const max = d('2024-03-31')

  it('returns date unchanged when within range', () => {
    const date = d('2024-03-15')
    expect(clampDate(date, min, max).toString()).toBe('2024-03-15')
  })

  it('clamps to min when below', () => {
    expect(clampDate(d('2024-02-10'), min, max).toString()).toBe('2024-03-01')
  })

  it('clamps to max when above', () => {
    expect(clampDate(d('2024-04-10'), min, max).toString()).toBe('2024-03-31')
  })

  it('works with only min', () => {
    expect(clampDate(d('2024-01-01'), min, undefined).toString()).toBe('2024-03-01')
    expect(clampDate(d('2024-05-01'), min, undefined).toString()).toBe('2024-05-01')
  })

  it('works with only max', () => {
    expect(clampDate(d('2024-04-01'), undefined, max).toString()).toBe('2024-03-31')
    expect(clampDate(d('2024-02-01'), undefined, max).toString()).toBe('2024-02-01')
  })

  it('works with no bounds', () => {
    const date = d('2024-03-15')
    expect(clampDate(date, undefined, undefined).toString()).toBe('2024-03-15')
  })
})

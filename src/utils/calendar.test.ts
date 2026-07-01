import { describe, it, expect } from 'vitest'
import { Temporal } from '@js-temporal/polyfill'
import { buildWeekGrid, getFirstDayOfWeek, isSameDay, isBefore, isAfter, isDateDisabled } from './calendar'

describe('getFirstDayOfWeek', () => {
  it('returns 0 (Monday) for en-GB', () => {
    expect(getFirstDayOfWeek('en-GB')).toBe(0)
  })

  it('returns 6 (Sunday) for en-US', () => {
    // en-US week starts on Sunday; Intl maps Sunday to 7 → normalised to 6
    const result = getFirstDayOfWeek('en-US')
    expect(result).toBe(6)
  })

  it('returns 0 (Monday) for unknown locale (fallback)', () => {
    expect(getFirstDayOfWeek('xx-INVALID')).toBe(0)
  })

  it('buildWeekGrid starts on Sunday for en-US locale', () => {
    // 2024-09-01 is a Sunday — with Sunday-first locale, it should be the first cell
    const month = Temporal.PlainYearMonth.from('2024-09')
    const weeks = buildWeekGrid(month, 'en-US')
    expect(weeks[0]?.[0]?.toString()).toBe('2024-09-01')
  })
})

describe('buildWeekGrid', () => {
  it('returns 6 weeks of 7 days each', () => {
    const month = Temporal.PlainYearMonth.from('2024-03')
    const weeks = buildWeekGrid(month)
    expect(weeks).toHaveLength(6)
    weeks.forEach((week) => expect(week).toHaveLength(7))
  })

  it('starts on Monday by default (en-GB locale)', () => {
    const month = Temporal.PlainYearMonth.from('2024-01') // Jan 1 = Monday
    const weeks = buildWeekGrid(month, 'en-GB')
    const firstDay = weeks[0]?.[0]
    expect(firstDay?.toString()).toBe('2024-01-01')
  })

  it('contains all days of the month', () => {
    const month = Temporal.PlainYearMonth.from('2024-02') // leap year Feb
    const weeks = buildWeekGrid(month)
    const allDays = weeks.flat()
    const inMonth = allDays.filter(
      (d) => d.year === 2024 && d.month === 2,
    )
    expect(inMonth).toHaveLength(29) // 2024 is a leap year
  })

  it('grid includes padding days outside the month', () => {
    const month = Temporal.PlainYearMonth.from('2024-03')
    const weeks = buildWeekGrid(month)
    const allDays = weeks.flat()
    expect(allDays).toHaveLength(42) // always 6*7
  })
})

describe('buildWeekGrid weekStartsOn override', () => {
  it('overrides locale default: forces Sunday-first even for en-GB', () => {
    const month = Temporal.PlainYearMonth.from('2024-09') // Sep 1 2024 is a Sunday
    const weeks = buildWeekGrid(month, 'en-GB', 0)
    expect(weeks[0]?.[0]?.toString()).toBe('2024-09-01')
  })

  it('overrides locale default: forces Monday-first even for en-US', () => {
    const month = Temporal.PlainYearMonth.from('2024-01') // Jan 1 2024 is a Monday
    const weeks = buildWeekGrid(month, 'en-US', 1)
    expect(weeks[0]?.[0]?.toString()).toBe('2024-01-01')
  })

  it('supports Saturday-first (weekStartsOn=6)', () => {
    const month = Temporal.PlainYearMonth.from('2024-03') // Mar 1 2024 is a Friday
    const weeks = buildWeekGrid(month, 'en-US', 6)
    expect(weeks[0]?.[0]?.toString()).toBe('2024-02-24') // preceding Saturday
  })
})

describe('isSameDay', () => {
  it('returns true for equal dates', () => {
    const a = Temporal.PlainDate.from('2024-01-15')
    const b = Temporal.PlainDate.from('2024-01-15')
    expect(isSameDay(a, b)).toBe(true)
  })

  it('returns false for different dates', () => {
    const a = Temporal.PlainDate.from('2024-01-15')
    const b = Temporal.PlainDate.from('2024-01-16')
    expect(isSameDay(a, b)).toBe(false)
  })
})

describe('isBefore / isAfter', () => {
  const a = Temporal.PlainDate.from('2024-01-01')
  const b = Temporal.PlainDate.from('2024-06-15')
  it('isBefore', () => expect(isBefore(a, b)).toBe(true))
  it('isAfter', () => expect(isAfter(b, a)).toBe(true))
  it('not before self', () => expect(isBefore(a, a)).toBe(false))
})

describe('isDateDisabled', () => {
  const date = Temporal.PlainDate.from('2024-03-15')
  const min = Temporal.PlainDate.from('2024-03-10')
  const max = Temporal.PlainDate.from('2024-03-20')

  it('disabled by min', () => {
    const before = Temporal.PlainDate.from('2024-03-05')
    expect(isDateDisabled(before, undefined, min, undefined)).toBe(true)
  })

  it('disabled by max', () => {
    const after = Temporal.PlainDate.from('2024-03-25')
    expect(isDateDisabled(after, undefined, undefined, max)).toBe(true)
  })

  it('not disabled when in range', () => {
    expect(isDateDisabled(date, undefined, min, max)).toBe(false)
  })

  it('disabled by explicit array', () => {
    expect(isDateDisabled(date, [date], undefined, undefined)).toBe(true)
  })

  it('disabled by predicate', () => {
    expect(isDateDisabled(date, (d) => d.day === 15, undefined, undefined)).toBe(true)
  })
})

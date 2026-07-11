import { describe, it, expect } from 'vitest'
import { MIDNIGHT, buildHourOptions, buildMinuteOptions } from './time'

describe('buildHourOptions', () => {
  it('lists 0–23 for a 24-hour cycle', () => {
    const hours = buildHourOptions(24, 1)
    expect(hours).toHaveLength(24)
    expect(hours[0]).toBe(0)
    expect(hours.at(-1)).toBe(23)
  })

  it('lists 1–12 for a 12-hour cycle', () => {
    const hours = buildHourOptions(12, 1)
    expect(hours).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  })

  it('thins the list by the step while keeping the first value', () => {
    expect(buildHourOptions(24, 6)).toEqual([0, 6, 12, 18])
  })

  it('rejects a non-positive step instead of looping forever', () => {
    expect(() => buildHourOptions(24, 0)).toThrow(RangeError)
    expect(() => buildHourOptions(24, -1)).toThrow(RangeError)
  })

  it('rejects a fractional step', () => {
    expect(() => buildHourOptions(24, 1.5)).toThrow(RangeError)
  })
})

describe('buildMinuteOptions', () => {
  it('lists every minute for a step of 1', () => {
    expect(buildMinuteOptions(1)).toHaveLength(60)
  })

  it('lists quarter hours for a step of 15', () => {
    expect(buildMinuteOptions(15)).toEqual([0, 15, 30, 45])
  })

  it('rejects a non-positive step instead of looping forever', () => {
    expect(() => buildMinuteOptions(0)).toThrow(RangeError)
    expect(() => buildMinuteOptions(-5)).toThrow(RangeError)
  })
})

describe('MIDNIGHT', () => {
  it('is the zero time of day', () => {
    expect(MIDNIGHT.toString()).toBe('00:00:00')
  })
})

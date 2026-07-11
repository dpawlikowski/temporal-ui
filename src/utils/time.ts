import { Temporal } from '@js-temporal/polyfill'
import { HOURS_IN_DAY, HOURS_IN_HALF_DAY, MINUTES_IN_HOUR } from './constants'

/** The zero time-of-day (00:00:00), used as the base when no time is selected yet. */
export const MIDNIGHT: Temporal.PlainTime = Temporal.PlainTime.from({ hour: 0, minute: 0 })

/** How the hour column should be numbered. */
export type HourCycle = 12 | 24

/**
 * Guards the `step` used to thin an option list. A non-positive step would loop
 * forever (freezing the tab) and a fractional step yields non-integer clock
 * fields, so both are rejected loudly at the boundary rather than silently.
 *
 * @throws {RangeError} when `step` is not a positive integer.
 */
function assertPositiveIntegerStep(step: number): void {
  if (!Number.isInteger(step) || step <= 0) {
    throw new RangeError(`step must be a positive integer, received ${step}`)
  }
}

/**
 * Builds the ordered list of selectable hour values for a picker column.
 *
 * A 24-hour cycle yields `0…23`; a 12-hour cycle yields `1…12`. `step` thins the
 * list (e.g. `step: 2` → every other hour) while always keeping the first value.
 *
 * @throws {RangeError} when `step` is not a positive integer.
 */
export function buildHourOptions(hourCycle: HourCycle, step: number): number[] {
  assertPositiveIntegerStep(step)
  const isTwelveHour = hourCycle === HOURS_IN_HALF_DAY
  const firstHour = isTwelveHour ? 1 : 0
  const hourCount = isTwelveHour ? HOURS_IN_HALF_DAY : HOURS_IN_DAY

  const hours: number[] = []
  for (let offset = 0; offset < hourCount; offset += step) {
    hours.push(firstHour + offset)
  }
  return hours
}

/**
 * Builds the ordered list of selectable minute (or second) values, `0…59` thinned by `step`.
 *
 * @throws {RangeError} when `step` is not a positive integer.
 */
export function buildMinuteOptions(step: number): number[] {
  assertPositiveIntegerStep(step)
  const minutes: number[] = []
  for (let minute = 0; minute < MINUTES_IN_HOUR; minute += step) {
    minutes.push(minute)
  }
  return minutes
}

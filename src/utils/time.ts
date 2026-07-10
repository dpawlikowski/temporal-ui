import { Temporal } from '@js-temporal/polyfill'
import { HOURS_IN_DAY, HOURS_IN_HALF_DAY, MINUTES_IN_HOUR } from './constants'

/** The zero time-of-day (00:00:00), used as the base when no time is selected yet. */
export const MIDNIGHT: Temporal.PlainTime = Temporal.PlainTime.from({ hour: 0, minute: 0 })

/** How the hour column should be numbered. */
export type HourCycle = 12 | 24

/**
 * Builds the ordered list of selectable hour values for a picker column.
 *
 * A 24-hour cycle yields `0…23`; a 12-hour cycle yields `1…12`. `step` thins the
 * list (e.g. `step: 2` → every other hour) while always keeping the first value.
 */
export function buildHourOptions(hourCycle: HourCycle, step: number): number[] {
  const isTwelveHour = hourCycle === HOURS_IN_HALF_DAY
  const firstHour = isTwelveHour ? 1 : 0
  const hourCount = isTwelveHour ? HOURS_IN_HALF_DAY : HOURS_IN_DAY

  const hours: number[] = []
  for (let offset = 0; offset < hourCount; offset += step) {
    hours.push(firstHour + offset)
  }
  return hours
}

/** Builds the ordered list of selectable minute (or second) values, `0…59` thinned by `step`. */
export function buildMinuteOptions(step: number): number[] {
  const minutes: number[] = []
  for (let minute = 0; minute < MINUTES_IN_HOUR; minute += step) {
    minutes.push(minute)
  }
  return minutes
}

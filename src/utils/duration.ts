import { Temporal } from '@js-temporal/polyfill'

export function daysBetween(start: Temporal.PlainDate, end: Temporal.PlainDate): number {
  return start.until(end, { largestUnit: 'day' }).days
}

export function clampDate(
  date: Temporal.PlainDate,
  min?: Temporal.PlainDate,
  max?: Temporal.PlainDate,
): Temporal.PlainDate {
  if (min && Temporal.PlainDate.compare(date, min) < 0) return min
  if (max && Temporal.PlainDate.compare(date, max) > 0) return max
  return date
}

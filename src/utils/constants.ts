/**
 * Domain constants shared across the calendar and time utilities.
 *
 * Centralising these removes "magic numbers" from the logic and gives every
 * value a single, self-documenting source of truth.
 */

/** Number of days in a week — the width of every calendar row. */
export const DAYS_IN_WEEK = 7

/**
 * Number of week rows rendered for any month. Six rows is the smallest count
 * that can always contain a full month plus its leading/trailing overflow days,
 * so the grid never changes height between months.
 */
export const WEEKS_IN_MONTH_GRID = 6

/**
 * ISO-8601 weekday numbering, as returned by `Temporal.PlainDate.dayOfWeek`.
 * Monday is 1 and Sunday is 7.
 */
export const ISO_WEEKDAY = {
  monday: 1,
  sunday: 7,
} as const

/** Weekday numbering used by the public `weekStartsOn` option (Sunday-first). */
export const SUNDAY_FIRST_WEEKDAY = {
  sunday: 0,
  saturday: 6,
} as const

/** Hours in a full day — the exclusive upper bound of a 24-hour cycle. */
export const HOURS_IN_DAY = 24

/** Number of hours shown on a 12-hour clock face (1–12). */
export const HOURS_IN_HALF_DAY = 12

/** Minutes in an hour — the exclusive upper bound when listing minute options. */
export const MINUTES_IN_HOUR = 60

/** Seconds in a minute. */
export const SECONDS_IN_MINUTE = 60

/** Nanoseconds in a second — used to convert Temporal offsets to seconds. */
export const NANOSECONDS_IN_SECOND = 1_000_000_000

/** Zero-padding width for two-digit hour/minute fields in `HH:MM`. */
export const TWO_DIGIT_PAD = 2

import { Temporal } from '@js-temporal/polyfill'
import {
  DAYS_IN_WEEK,
  ISO_WEEKDAY,
  SUNDAY_FIRST_WEEKDAY,
  WEEKS_IN_MONTH_GRID,
} from './constants'

/** A Monday-first weekday index: 0 (Monday) – 6 (Sunday). */
type MondayFirstWeekday = number

/** Returns the Monday-first index (0=Mon…6=Sun) of the first day of week for a locale. */
export function getFirstDayOfWeek(locale: string): MondayFirstWeekday {
  try {
    const loc = new Intl.Locale(locale)
    // weekInfo available in Chrome 130+
    const info = (loc as Intl.Locale & { weekInfo?: { firstDay: number } }).weekInfo
    if (info) {
      return isoToMondayFirst(info.firstDay)
    }
  } catch {
    // Locale/weekInfo unsupported — fall through to the Monday default.
  }
  return SUNDAY_FIRST_WEEKDAY.sunday // resolves to Monday after normalisation below
}

/** Normalises an ISO weekday (1=Mon…7=Sun) to a Monday-first index (0=Mon…6=Sun). */
function isoToMondayFirst(isoWeekday: number): MondayFirstWeekday {
  return isoWeekday === ISO_WEEKDAY.sunday ? DAYS_IN_WEEK - 1 : isoWeekday - 1
}

/** Converts a Sunday-first weekday index (0=Sun…6=Sat) to Monday-first (0=Mon…6=Sun). */
function sundayFirstToMondayFirst(weekStartsOn: number): MondayFirstWeekday {
  return weekStartsOn === SUNDAY_FIRST_WEEKDAY.sunday ? DAYS_IN_WEEK - 1 : weekStartsOn - 1
}

/**
 * Resolves the Monday-first index (0=Mon…6=Sun) on which the displayed week
 * begins. An explicit `weekStartsOn` (Sunday-first, matching the public option)
 * wins; otherwise the locale's own first day of week is used.
 *
 * This is the single source of truth shared by the grid layout and the keyboard
 * Home/End handlers, so both always agree on where a week starts.
 */
export function resolveWeekStart(locale = 'iso8601', weekStartsOn?: number): MondayFirstWeekday {
  return weekStartsOn !== undefined ? sundayFirstToMondayFirst(weekStartsOn) : getFirstDayOfWeek(locale)
}

/**
 * How many days `date` sits *after* the start of its displayed week (0…6).
 *
 * `0` means `date` is the first cell of its row; {@link DAYS_IN_WEEK}`- 1` means
 * it is the last. Used to move focus to the start (Home) or end (End) of the week.
 */
export function dayOfWeekIndex(
  date: Temporal.PlainDate,
  locale = 'iso8601',
  weekStartsOn?: number,
): number {
  const weekStart = resolveWeekStart(locale, weekStartsOn)
  return (isoToMondayFirst(date.dayOfWeek) - weekStart + DAYS_IN_WEEK) % DAYS_IN_WEEK
}

/**
 * Builds a {@link WEEKS_IN_MONTH_GRID}-row × {@link DAYS_IN_WEEK}-col calendar grid
 * for the given year-month. Days outside the month fill the edges so the grid is
 * always a complete, fixed-size rectangle.
 */
export function buildWeekGrid(
  month: Temporal.PlainYearMonth,
  locale = 'iso8601',
  weekStartsOn?: number,
): Temporal.PlainDate[][] {
  const firstDayOfWeek = resolveWeekStart(locale, weekStartsOn)
  const firstOfMonth = month.toPlainDate({ day: 1 })
  const firstWeekdayIndex = isoToMondayFirst(firstOfMonth.dayOfWeek)

  // Days to walk back from the 1st to reach the start of the first displayed row.
  const leadingDays = (firstWeekdayIndex - firstDayOfWeek + DAYS_IN_WEEK) % DAYS_IN_WEEK
  const gridStart = firstOfMonth.subtract({ days: leadingDays })

  const weeks: Temporal.PlainDate[][] = []
  let current = gridStart

  for (let week = 0; week < WEEKS_IN_MONTH_GRID; week++) {
    const row: Temporal.PlainDate[] = []
    for (let dayOfWeek = 0; dayOfWeek < DAYS_IN_WEEK; dayOfWeek++) {
      row.push(current)
      current = current.add({ days: 1 })
    }
    weeks.push(row)
  }

  return weeks
}

export function isSameDay(a: Temporal.PlainDate, b: Temporal.PlainDate): boolean {
  return Temporal.PlainDate.compare(a, b) === 0
}

export function isBefore(a: Temporal.PlainDate, b: Temporal.PlainDate): boolean {
  return Temporal.PlainDate.compare(a, b) < 0
}

export function isAfter(a: Temporal.PlainDate, b: Temporal.PlainDate): boolean {
  return Temporal.PlainDate.compare(a, b) > 0
}

export function isDateDisabled(
  date: Temporal.PlainDate,
  disabled: Temporal.PlainDate[] | ((d: Temporal.PlainDate) => boolean) | undefined,
  min: Temporal.PlainDate | undefined,
  max: Temporal.PlainDate | undefined,
): boolean {
  if (min && isBefore(date, min)) return true
  if (max && isAfter(date, max)) return true
  if (!disabled) return false
  if (typeof disabled === 'function') return disabled(date)
  return disabled.some((d) => isSameDay(d, date))
}

import { Temporal } from '@js-temporal/polyfill'

/** Returns 0 (Monday) – 6 (Sunday) index of the first day of week for a given locale. */
export function getFirstDayOfWeek(locale: string): number {
  try {
    const loc = new Intl.Locale(locale)
    // weekInfo available in Chrome 130+
    const info = (loc as Intl.Locale & { weekInfo?: { firstDay: number } }).weekInfo
    if (info) {
      // Intl uses 1=Mon…7=Sun; normalise to 0=Mon…6=Sun
      return info.firstDay === 7 ? 6 : info.firstDay - 1
    }
  } catch {
    // ignore
  }
  return 0 // default: Monday
}

/**
 * Builds a 6-row × 7-col calendar grid for the given year-month.
 * Days outside the month fill the edges so the grid is always complete.
 */
/** Converts a Sunday-first weekday index (0=Sun…6=Sat) to Monday-first (0=Mon…6=Sun). */
function toMondayFirst(weekStartsOn: number): number {
  return weekStartsOn === 0 ? 6 : weekStartsOn - 1
}

export function buildWeekGrid(
  month: Temporal.PlainYearMonth,
  locale = 'iso8601',
  weekStartsOn?: number,
): Temporal.PlainDate[][] {
  const firstDayOfWeek =
    weekStartsOn !== undefined ? toMondayFirst(weekStartsOn) : getFirstDayOfWeek(locale)
  const firstOfMonth = month.toPlainDate({ day: 1 })
  // dayOfWeek: 1=Mon…7=Sun — convert to 0-indexed
  const dayOfWeekIdx = firstOfMonth.dayOfWeek - 1 // 0=Mon…6=Sun

  // How many days to go back from the 1st to reach the start of the first displayed row
  const offset = (dayOfWeekIdx - firstDayOfWeek + 7) % 7
  const gridStart = firstOfMonth.subtract({ days: offset })

  const weeks: Temporal.PlainDate[][] = []
  let current = gridStart

  for (let week = 0; week < 6; week++) {
    const row: Temporal.PlainDate[] = []
    for (let day = 0; day < 7; day++) {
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

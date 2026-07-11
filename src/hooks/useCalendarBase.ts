import { useState, useCallback, useMemo } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { buildWeekGrid, isSameDay, isDateDisabled } from '../utils/calendar'
import { useCalendarKeyboard } from './useCalendarKeyboard'
import type { CalendarPropGetters } from '../types'

const DEFAULT_LOCALE = 'en-US'

/** Options common to every calendar-grid picker. */
export interface CalendarBaseOptions {
  /**
   * Date used once, on mount, to seed the visible month and initial keyboard
   * focus. Later changes are ignored so navigation is not reset by re-renders.
   */
  seedDate: Temporal.PlainDate
  /** Invoked when a date is committed via click, Enter or Space. */
  onSelect: (date: Temporal.PlainDate) => void
  min?: Temporal.PlainDate
  max?: Temporal.PlainDate
  disabled?: Temporal.PlainDate[] | ((date: Temporal.PlainDate) => boolean)
  locale?: string
  weekStartsOn?: number
  /** Override "today" — useful in tests. */
  now?: Temporal.PlainDate
}

/**
 * Everything the three calendar pickers (`useDatePicker`, `useDateRangePicker`,
 * `useDateTimePicker`) share: the visible month, the week grid, keyboard-driven
 * focus and the day-state predicates. Each picker layers its own selection model
 * on top, keeping this the single source of truth for calendar behaviour.
 */
export interface CalendarBase extends CalendarPropGetters {
  today: Temporal.PlainDate
  month: Temporal.PlainYearMonth
  weeks: Temporal.PlainDate[][]
  goToMonth: (month: Temporal.PlainYearMonth) => void
  goToPrevMonth: () => void
  goToNextMonth: () => void
  focused: Temporal.PlainDate
  setFocused: (date: Temporal.PlainDate) => void
  isFocused: (date: Temporal.PlainDate) => boolean
  isToday: (date: Temporal.PlainDate) => boolean
  isOutsideMonth: (date: Temporal.PlainDate) => boolean
  isDisabled: (date: Temporal.PlainDate) => boolean
  announcement: string
}

export function useCalendarBase(options: CalendarBaseOptions): CalendarBase {
  const {
    seedDate,
    onSelect,
    min,
    max,
    disabled,
    locale = DEFAULT_LOCALE,
    weekStartsOn,
    now,
  } = options

  // Resolve "today" once per `now` value so day-state predicates stay stable
  // across renders (it should never change mid-session anyway).
  const today = useMemo(() => now ?? Temporal.Now.plainDateISO(), [now])

  // Seed the visible month and focus from `seedDate` on mount only. `useState`
  // initialisers run once, so subsequent `seedDate` changes are intentionally
  // ignored — the user's navigation wins over prop churn.
  const [month, setMonth] = useState<Temporal.PlainYearMonth>(() => seedDate.toPlainYearMonth())
  const [focused, setFocusedState] = useState<Temporal.PlainDate>(() => seedDate)

  const weeks = useMemo(
    () => buildWeekGrid(month, locale, weekStartsOn),
    [month, locale, weekStartsOn],
  )

  // Moving focus outside the visible month scrolls the grid to follow it.
  const setFocused = useCallback((date: Temporal.PlainDate) => {
    setFocusedState(date)
    const targetMonth = date.toPlainYearMonth()
    setMonth((current) =>
      Temporal.PlainYearMonth.compare(targetMonth, current) !== 0 ? targetMonth : current,
    )
  }, [])

  const keyboard = useCalendarKeyboard({
    focused,
    onFocusChange: setFocused,
    onSelect,
    min,
    max,
    disabled,
    locale,
    weekStartsOn,
  })

  const goToMonth = useCallback((target: Temporal.PlainYearMonth) => setMonth(target), [])
  const goToPrevMonth = useCallback(() => setMonth((m) => m.subtract({ months: 1 })), [])
  const goToNextMonth = useCallback(() => setMonth((m) => m.add({ months: 1 })), [])

  const isFocused = useCallback((date: Temporal.PlainDate) => isSameDay(date, focused), [focused])
  const isToday = useCallback((date: Temporal.PlainDate) => isSameDay(date, today), [today])

  const isOutsideMonth = useCallback(
    (date: Temporal.PlainDate) => date.year !== month.year || date.month !== month.month,
    [month],
  )

  const isDisabled = useCallback(
    (date: Temporal.PlainDate) => isDateDisabled(date, disabled, min, max),
    [disabled, min, max],
  )

  return {
    today,
    month,
    weeks,
    goToMonth,
    goToPrevMonth,
    goToNextMonth,
    focused,
    setFocused,
    isFocused,
    isToday,
    isOutsideMonth,
    isDisabled,
    getGridProps: keyboard.getGridProps,
    getDayProps: keyboard.getDayProps,
    announcement: keyboard.announcement,
    getLiveRegionProps: keyboard.getLiveRegionProps,
  }
}

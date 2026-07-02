import { useState, useCallback, useMemo } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { buildWeekGrid, isSameDay, isDateDisabled, isBefore, isAfter } from '../utils/calendar'
import { useCalendarKeyboard } from './useCalendarKeyboard'
import type { UseDateRangePickerOptions, UseDateRangePickerReturn, DateRange } from '../types'

const EMPTY_RANGE: DateRange = { start: null, end: null }

export function useDateRangePicker(options: UseDateRangePickerOptions = {}): UseDateRangePickerReturn {
  const {
    value,
    defaultValue,
    onChange,
    min,
    max,
    disabled,
    locale = 'en-US',
    weekStartsOn,
    now,
  } = options

  const today = now ?? Temporal.Now.plainDateISO()
  const isControlled = value !== undefined

  const [internalRange, setInternalRange] = useState<DateRange>(defaultValue ?? EMPTY_RANGE)
  const range = isControlled ? (value ?? EMPTY_RANGE) : internalRange

  const [hoveredDate, setHoveredDate] = useState<Temporal.PlainDate | null>(null)

  const initialMonth = useMemo(
    () => (range.start ?? today).toPlainYearMonth(),
    // Intentionally empty: this should only compute once on mount to seed the
    // initial visible month, not re-run whenever `range`/`today` change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const [month, setMonth] = useState<Temporal.PlainYearMonth>(initialMonth)
  const [focused, setFocusedState] = useState<Temporal.PlainDate>(range.start ?? today)

  const weeks = useMemo(
    () => buildWeekGrid(month, locale, weekStartsOn),
    [month, locale, weekStartsOn],
  )

  const select = useCallback(
    (date: Temporal.PlainDate) => {
      if (isDateDisabled(date, disabled, min, max)) return

      const next = (prev: DateRange): DateRange => {
        // If no start or both set → start fresh selection
        if (!prev.start || (prev.start && prev.end)) {
          return { start: date, end: null }
        }
        // start set but no end
        if (isBefore(date, prev.start)) {
          return { start: date, end: prev.start }
        }
        return { start: prev.start, end: date }
      }

      if (!isControlled) {
        setInternalRange((prev) => {
          const n = next(prev)
          onChange?.(n)
          return n
        })
      } else {
        onChange?.(next(range))
      }
    },
    [isControlled, disabled, min, max, onChange, range],
  )

  const onDateHover = useCallback((date: Temporal.PlainDate | null) => setHoveredDate(date), [])

  const handleFocusChange = useCallback((date: Temporal.PlainDate) => {
    setFocusedState(date)
    const ym = date.toPlainYearMonth()
    setMonth((m) => (Temporal.PlainYearMonth.compare(ym, m) !== 0 ? ym : m))
  }, [])

  const keyboard = useCalendarKeyboard({
    focused,
    onFocusChange: handleFocusChange,
    onSelect: select,
    min,
    max,
    disabled,
    locale,
  })

  const goToMonth = useCallback((m: Temporal.PlainYearMonth) => setMonth(m), [])
  const goToPrevMonth = useCallback(() => setMonth((m) => m.subtract({ months: 1 })), [])
  const goToNextMonth = useCallback(() => setMonth((m) => m.add({ months: 1 })), [])

  const isRangeStart = useCallback(
    (date: Temporal.PlainDate) => !!range.start && isSameDay(date, range.start),
    [range.start],
  )

  const isRangeEnd = useCallback(
    (date: Temporal.PlainDate) => !!range.end && isSameDay(date, range.end),
    [range.end],
  )

  const isInRange = useCallback(
    (date: Temporal.PlainDate) => {
      if (!range.start || !range.end) return false
      return isAfter(date, range.start) && isBefore(date, range.end)
    },
    [range.start, range.end],
  )

  // Previews the would-be range while `start` is picked but `end` isn't yet.
  const isInHoverPreview = useCallback(
    (date: Temporal.PlainDate) => {
      if (!range.start || range.end || !hoveredDate) return false
      const [from, to] = isBefore(hoveredDate, range.start)
        ? [hoveredDate, range.start]
        : [range.start, hoveredDate]
      return isAfter(date, from) && isBefore(date, to)
    },
    [range.start, range.end, hoveredDate],
  )

  const isSelected = useCallback(
    (date: Temporal.PlainDate) => isRangeStart(date) || isRangeEnd(date),
    [isRangeStart, isRangeEnd],
  )

  const isToday = useCallback(
    (date: Temporal.PlainDate) => isSameDay(date, today),
    [today],
  )

  const isOutsideMonth = useCallback(
    (date: Temporal.PlainDate) => date.year !== month.year || date.month !== month.month,
    [month],
  )

  const isDisabled = useCallback(
    (date: Temporal.PlainDate) => isDateDisabled(date, disabled, min, max),
    [disabled, min, max],
  )

  const isFocused = useCallback(
    (date: Temporal.PlainDate) => isSameDay(date, focused),
    [focused],
  )

  return {
    weeks,
    month,
    goToMonth,
    goToPrevMonth,
    goToNextMonth,
    range,
    select,
    isSelected,
    isRangeStart,
    isRangeEnd,
    isInRange,
    isToday,
    isOutsideMonth,
    isDisabled,
    hoveredDate,
    onDateHover,
    isInHoverPreview,
    focused,
    setFocused: handleFocusChange,
    isFocused,
    getGridProps: keyboard.getGridProps,
    getDayProps: keyboard.getDayProps,
    announcement: keyboard.announcement,
    getLiveRegionProps: keyboard.getLiveRegionProps,
  }
}

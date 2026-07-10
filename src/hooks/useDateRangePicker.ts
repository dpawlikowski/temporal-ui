import { useState, useCallback } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { isSameDay, isDateDisabled, isBefore, isAfter } from '../utils/calendar'
import { useCalendarBase } from './useCalendarBase'
import type { UseDateRangePickerOptions, UseDateRangePickerReturn, DateRange } from '../types'

const EMPTY_RANGE: DateRange = { start: null, end: null }

/** Computes the next range from a click, implementing the standard two-tap selection flow. */
function nextRange(prev: DateRange, date: Temporal.PlainDate): DateRange {
  const isStartingFresh = !prev.start || (prev.start && prev.end)
  if (isStartingFresh) return { start: date, end: null }
  // A start exists without an end: the second click closes the range, ordering
  // the two endpoints so `start` is always on or before `end`.
  return isBefore(date, prev.start!)
    ? { start: date, end: prev.start }
    : { start: prev.start, end: date }
}

export function useDateRangePicker(options: UseDateRangePickerOptions = {}): UseDateRangePickerReturn {
  const { value, defaultValue, onChange, min, max, disabled, locale, weekStartsOn, now } = options

  const isControlled = value !== undefined
  const [internalRange, setInternalRange] = useState<DateRange>(defaultValue ?? EMPTY_RANGE)
  const range = isControlled ? (value ?? EMPTY_RANGE) : internalRange

  const [hoveredDate, setHoveredDate] = useState<Temporal.PlainDate | null>(null)

  const select = useCallback(
    (date: Temporal.PlainDate) => {
      if (isDateDisabled(date, disabled, min, max)) return
      if (isControlled) {
        onChange?.(nextRange(range, date))
        return
      }
      setInternalRange((prev) => {
        const next = nextRange(prev, date)
        onChange?.(next)
        return next
      })
    },
    [isControlled, disabled, min, max, onChange, range],
  )

  const calendar = useCalendarBase({
    seedDate: range.start ?? now ?? Temporal.Now.plainDateISO(),
    onSelect: select,
    min,
    max,
    disabled,
    locale,
    weekStartsOn,
    now,
  })

  const onDateHover = useCallback((date: Temporal.PlainDate | null) => setHoveredDate(date), [])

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

  return {
    weeks: calendar.weeks,
    month: calendar.month,
    goToMonth: calendar.goToMonth,
    goToPrevMonth: calendar.goToPrevMonth,
    goToNextMonth: calendar.goToNextMonth,
    range,
    select,
    isSelected,
    isRangeStart,
    isRangeEnd,
    isInRange,
    isToday: calendar.isToday,
    isOutsideMonth: calendar.isOutsideMonth,
    isDisabled: calendar.isDisabled,
    hoveredDate,
    onDateHover,
    isInHoverPreview,
    focused: calendar.focused,
    setFocused: calendar.setFocused,
    isFocused: calendar.isFocused,
    getGridProps: calendar.getGridProps,
    getDayProps: calendar.getDayProps,
    announcement: calendar.announcement,
    getLiveRegionProps: calendar.getLiveRegionProps,
  }
}

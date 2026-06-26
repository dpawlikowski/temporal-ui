import { useState, useCallback, useMemo } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { buildWeekGrid, isSameDay, isDateDisabled, isBefore, isAfter } from '../utils/calendar'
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
    now,
  } = options

  const today = now ?? Temporal.Now.plainDateISO()
  const isControlled = value !== undefined

  const [internalRange, setInternalRange] = useState<DateRange>(defaultValue ?? EMPTY_RANGE)
  const range = isControlled ? (value ?? EMPTY_RANGE) : internalRange

  const initialMonth = useMemo(
    () => (range.start ?? today).toPlainYearMonth(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const [month, setMonth] = useState<Temporal.PlainYearMonth>(initialMonth)

  const weeks = useMemo(() => buildWeekGrid(month, locale), [month, locale])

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
  }
}

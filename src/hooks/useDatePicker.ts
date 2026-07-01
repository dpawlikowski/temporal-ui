import { useState, useCallback, useMemo } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { buildWeekGrid, isSameDay, isDateDisabled } from '../utils/calendar'
import { useCalendarKeyboard } from './useCalendarKeyboard'
import type { UseDatePickerOptions, UseDatePickerReturn } from '../types'

export function useDatePicker(options: UseDatePickerOptions = {}): UseDatePickerReturn {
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

  const [internalSelected, setInternalSelected] = useState<Temporal.PlainDate | null>(
    defaultValue ?? null,
  )
  const selected = isControlled ? (value ?? null) : internalSelected

  const initialMonth = useMemo(
    () => (selected ?? today).toPlainYearMonth(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const [month, setMonth] = useState<Temporal.PlainYearMonth>(initialMonth)
  const [focused, setFocused] = useState<Temporal.PlainDate>(selected ?? today)

  const weeks = useMemo(
    () => buildWeekGrid(month, locale, weekStartsOn),
    [month, locale, weekStartsOn],
  )

  const select = useCallback(
    (date: Temporal.PlainDate) => {
      if (isDateDisabled(date, disabled, min, max)) return
      if (!isControlled) setInternalSelected(date)
      onChange?.(date)
    },
    [isControlled, disabled, min, max, onChange],
  )

  const handleFocusChange = useCallback(
    (date: Temporal.PlainDate) => {
      setFocused(date)
      // Auto-navigate month when focus moves outside current view
      const ym = date.toPlainYearMonth()
      setMonth((m) => (Temporal.PlainYearMonth.compare(ym, m) !== 0 ? ym : m))
    },
    [],
  )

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

  const isSelected = useCallback(
    (date: Temporal.PlainDate) => !!selected && isSameDay(date, selected),
    [selected],
  )

  const isFocused = useCallback(
    (date: Temporal.PlainDate) => isSameDay(date, focused),
    [focused],
  )

  const isToday = useCallback(
    (date: Temporal.PlainDate) => isSameDay(date, today),
    [today],
  )

  const isOutsideMonth = useCallback(
    (date: Temporal.PlainDate) =>
      date.year !== month.year || date.month !== month.month,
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
    selected,
    focused,
    setFocused: handleFocusChange,
    select,
    isSelected,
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

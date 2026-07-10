import { useState, useCallback } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { isSameDay, isDateDisabled } from '../utils/calendar'
import { useCalendarBase } from './useCalendarBase'
import type { UseDatePickerOptions, UseDatePickerReturn } from '../types'

export function useDatePicker(options: UseDatePickerOptions = {}): UseDatePickerReturn {
  const { value, defaultValue, onChange, min, max, disabled, locale, weekStartsOn, now } = options

  const isControlled = value !== undefined
  const [internalSelected, setInternalSelected] = useState<Temporal.PlainDate | null>(
    defaultValue ?? null,
  )
  const selected = isControlled ? (value ?? null) : internalSelected

  const select = useCallback(
    (date: Temporal.PlainDate) => {
      if (isDateDisabled(date, disabled, min, max)) return
      if (!isControlled) setInternalSelected(date)
      onChange?.(date)
    },
    [isControlled, disabled, min, max, onChange],
  )

  const calendar = useCalendarBase({
    seedDate: selected ?? now ?? Temporal.Now.plainDateISO(),
    onSelect: select,
    min,
    max,
    disabled,
    locale,
    weekStartsOn,
    now,
  })

  const isSelected = useCallback(
    (date: Temporal.PlainDate) => !!selected && isSameDay(date, selected),
    [selected],
  )

  return {
    weeks: calendar.weeks,
    month: calendar.month,
    goToMonth: calendar.goToMonth,
    goToPrevMonth: calendar.goToPrevMonth,
    goToNextMonth: calendar.goToNextMonth,
    selected,
    focused: calendar.focused,
    setFocused: calendar.setFocused,
    select,
    isSelected,
    isFocused: calendar.isFocused,
    isToday: calendar.isToday,
    isOutsideMonth: calendar.isOutsideMonth,
    isDisabled: calendar.isDisabled,
    getGridProps: calendar.getGridProps,
    getDayProps: calendar.getDayProps,
    announcement: calendar.announcement,
    getLiveRegionProps: calendar.getLiveRegionProps,
  }
}

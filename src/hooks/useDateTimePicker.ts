import { useState, useCallback } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { isSameDay, isDateDisabled } from '../utils/calendar'
import { MIDNIGHT } from '../utils/time'
import { useCalendarBase } from './useCalendarBase'
import type { UseDateTimePickerOptions, UseDateTimePickerReturn } from '../types'

export type { UseDateTimePickerOptions, UseDateTimePickerReturn }

const DEFAULT_MINUTE_STEP = 1

export function useDateTimePicker(options: UseDateTimePickerOptions = {}): UseDateTimePickerReturn {
  const {
    value,
    defaultValue,
    onChange,
    min,
    max,
    disabled,
    locale,
    weekStartsOn,
    now,
    minuteStep = DEFAULT_MINUTE_STEP,
  } = options

  const isControlled = value !== undefined
  const [internalSelected, setInternalSelected] = useState<Temporal.PlainDateTime | null>(
    defaultValue ?? null,
  )
  const selected = isControlled ? (value ?? null) : internalSelected

  const update = useCallback(
    (dateTime: Temporal.PlainDateTime) => {
      if (!isControlled) setInternalSelected(dateTime)
      onChange?.(dateTime)
    },
    [isControlled, onChange],
  )

  const select = useCallback((dateTime: Temporal.PlainDateTime) => update(dateTime), [update])

  const selectDate = useCallback(
    (date: Temporal.PlainDate) => {
      if (isDateDisabled(date, disabled, min, max)) return
      // Keep the already-chosen time of day; default to midnight on first pick.
      const time = selected ? selected.toPlainTime() : MIDNIGHT
      update(date.toPlainDateTime(time))
    },
    [selected, disabled, min, max, update],
  )

  const calendar = useCalendarBase({
    seedDate: selected?.toPlainDate() ?? now ?? Temporal.Now.plainDateISO(),
    onSelect: selectDate,
    min,
    max,
    disabled,
    locale,
    weekStartsOn,
    now,
  })

  /** Applies a partial time change to the current date-time, seeding from today at midnight. */
  const applyTimeField = useCallback(
    (fields: Temporal.PlainDateTimeLike) => {
      const base = selected ?? calendar.today.toPlainDateTime(MIDNIGHT)
      update(base.with(fields))
    },
    [selected, calendar.today, update],
  )

  const setHour = useCallback((hour: number) => applyTimeField({ hour }), [applyTimeField])
  const setSecond = useCallback((second: number) => applyTimeField({ second }), [applyTimeField])
  const setMinute = useCallback(
    (minute: number) => applyTimeField({ minute: Math.round(minute / minuteStep) * minuteStep }),
    [applyTimeField, minuteStep],
  )

  const isSelected = useCallback(
    (date: Temporal.PlainDate) => !!selected && isSameDay(date, selected.toPlainDate()),
    [selected],
  )

  return {
    weeks: calendar.weeks,
    month: calendar.month,
    goToMonth: calendar.goToMonth,
    goToPrevMonth: calendar.goToPrevMonth,
    goToNextMonth: calendar.goToNextMonth,
    isSelected,
    isToday: calendar.isToday,
    isOutsideMonth: calendar.isOutsideMonth,
    isDisabled: calendar.isDisabled,
    selectDate,
    setHour,
    setMinute,
    setSecond,
    selected,
    select,
    focused: calendar.focused,
    setFocused: calendar.setFocused,
    isFocused: calendar.isFocused,
    getGridProps: calendar.getGridProps,
    getDayProps: calendar.getDayProps,
    announcement: calendar.announcement,
    getLiveRegionProps: calendar.getLiveRegionProps,
  }
}

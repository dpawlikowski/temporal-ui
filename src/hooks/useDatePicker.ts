import { useState, useCallback, useMemo } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { buildWeekGrid, isSameDay, isDateDisabled } from '../utils/calendar'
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

  const weeks = useMemo(() => buildWeekGrid(month, locale), [month, locale])

  const select = useCallback(
    (date: Temporal.PlainDate) => {
      if (isDateDisabled(date, disabled, min, max)) return
      if (!isControlled) setInternalSelected(date)
      onChange?.(date)
    },
    [isControlled, disabled, min, max, onChange],
  )

  const goToMonth = useCallback((m: Temporal.PlainYearMonth) => setMonth(m), [])
  const goToPrevMonth = useCallback(() => setMonth((m) => m.subtract({ months: 1 })), [])
  const goToNextMonth = useCallback(() => setMonth((m) => m.add({ months: 1 })), [])

  const isSelected = useCallback(
    (date: Temporal.PlainDate) => !!selected && isSameDay(date, selected),
    [selected],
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
    select,
    isSelected,
    isToday,
    isOutsideMonth,
    isDisabled,
  }
}

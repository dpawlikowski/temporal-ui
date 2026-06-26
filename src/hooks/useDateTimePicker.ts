import { useState, useCallback, useMemo } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { buildWeekGrid, isSameDay, isDateDisabled } from '../utils/calendar'
import type { UseDatePickerOptions } from '../types'

export interface UseDateTimePickerOptions extends Omit<UseDatePickerOptions, 'value' | 'defaultValue' | 'onChange'> {
  value?: Temporal.PlainDateTime | null
  defaultValue?: Temporal.PlainDateTime
  onChange?: (dt: Temporal.PlainDateTime) => void
  minuteStep?: number
}

export interface UseDateTimePickerReturn {
  // Date part
  weeks: Temporal.PlainDate[][]
  month: Temporal.PlainYearMonth
  goToMonth: (month: Temporal.PlainYearMonth) => void
  goToPrevMonth: () => void
  goToNextMonth: () => void
  isSelected: (date: Temporal.PlainDate) => boolean
  isToday: (date: Temporal.PlainDate) => boolean
  isOutsideMonth: (date: Temporal.PlainDate) => boolean
  isDisabled: (date: Temporal.PlainDate) => boolean
  selectDate: (date: Temporal.PlainDate) => void
  // Time part
  setHour: (hour: number) => void
  setMinute: (minute: number) => void
  setSecond: (second: number) => void
  // Combined
  selected: Temporal.PlainDateTime | null
  select: (dt: Temporal.PlainDateTime) => void
}

export function useDateTimePicker(options: UseDateTimePickerOptions = {}): UseDateTimePickerReturn {
  const {
    value,
    defaultValue,
    onChange,
    min,
    max,
    disabled,
    locale = 'en-US',
    now,
    minuteStep = 1,
  } = options

  const today = now ?? Temporal.Now.plainDateISO()
  const isControlled = value !== undefined

  const [internalSelected, setInternalSelected] = useState<Temporal.PlainDateTime | null>(
    defaultValue ?? null,
  )
  const selected = isControlled ? (value ?? null) : internalSelected

  const initialMonth = useMemo(
    () => (selected?.toPlainDate() ?? today).toPlainYearMonth(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const [month, setMonth] = useState<Temporal.PlainYearMonth>(initialMonth)

  const weeks = useMemo(() => buildWeekGrid(month, locale), [month, locale])

  const update = useCallback(
    (dt: Temporal.PlainDateTime) => {
      if (!isControlled) setInternalSelected(dt)
      onChange?.(dt)
    },
    [isControlled, onChange],
  )

  const select = useCallback((dt: Temporal.PlainDateTime) => update(dt), [update])

  const selectDate = useCallback(
    (date: Temporal.PlainDate) => {
      if (isDateDisabled(date, disabled, min, max)) return
      const time = selected
        ? selected.toPlainTime()
        : Temporal.PlainTime.from({ hour: 0, minute: 0 })
      update(date.toPlainDateTime(time))
    },
    [selected, disabled, min, max, update],
  )

  const setHour = useCallback(
    (hour: number) => {
      const base = selected ?? today.toPlainDateTime(Temporal.PlainTime.from({ hour: 0, minute: 0 }))
      update(base.with({ hour }))
    },
    [selected, today, update],
  )

  const setMinute = useCallback(
    (minute: number) => {
      const snapped = Math.round(minute / minuteStep) * minuteStep
      const base = selected ?? today.toPlainDateTime(Temporal.PlainTime.from({ hour: 0, minute: 0 }))
      update(base.with({ minute: snapped }))
    },
    [selected, today, minuteStep, update],
  )

  const setSecond = useCallback(
    (second: number) => {
      const base = selected ?? today.toPlainDateTime(Temporal.PlainTime.from({ hour: 0, minute: 0 }))
      update(base.with({ second }))
    },
    [selected, today, update],
  )

  const goToMonth = useCallback((m: Temporal.PlainYearMonth) => setMonth(m), [])
  const goToPrevMonth = useCallback(() => setMonth((m) => m.subtract({ months: 1 })), [])
  const goToNextMonth = useCallback(() => setMonth((m) => m.add({ months: 1 })), [])

  const isSelected = useCallback(
    (date: Temporal.PlainDate) =>
      !!selected && isSameDay(date, selected.toPlainDate()),
    [selected],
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
    isSelected,
    isToday,
    isOutsideMonth,
    isDisabled,
    selectDate,
    setHour,
    setMinute,
    setSecond,
    selected,
    select,
  }
}

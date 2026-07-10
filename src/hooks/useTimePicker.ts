import { useState, useCallback, useMemo } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { MIDNIGHT, buildHourOptions, buildMinuteOptions } from '../utils/time'
import type { UseTimePickerOptions, UseTimePickerReturn } from '../types'

const DEFAULT_STEP = 1
const DEFAULT_HOUR_CYCLE = 24

/** Temporal's plural duration unit for each editable time field. */
const DURATION_UNIT = {
  hour: 'hours',
  minute: 'minutes',
  second: 'seconds',
} as const

type TimeUnit = keyof typeof DURATION_UNIT

export function useTimePicker(options: UseTimePickerOptions = {}): UseTimePickerReturn {
  const {
    value,
    defaultValue,
    onChange,
    minuteStep = DEFAULT_STEP,
    hourStep = DEFAULT_STEP,
    hourCycle = DEFAULT_HOUR_CYCLE,
  } = options

  const isControlled = value !== undefined

  const [internalSelected, setInternalSelected] = useState<Temporal.PlainTime | null>(
    defaultValue ?? null,
  )
  const selected = isControlled ? (value ?? null) : internalSelected

  const hours = useMemo(() => buildHourOptions(hourCycle, hourStep), [hourCycle, hourStep])
  const minutes = useMemo(() => buildMinuteOptions(minuteStep), [minuteStep])

  const update = useCallback(
    (time: Temporal.PlainTime) => {
      if (!isControlled) setInternalSelected(time)
      onChange?.(time)
    },
    [isControlled, onChange],
  )

  /** Applies a partial change to the current time, defaulting to midnight when unset. */
  const applyField = useCallback(
    (fields: Temporal.PlainTimeLike) => update((selected ?? MIDNIGHT).with(fields)),
    [selected, update],
  )

  const select = useCallback((time: Temporal.PlainTime) => update(time), [update])
  const setHour = useCallback((hour: number) => applyField({ hour }), [applyField])
  const setMinute = useCallback((minute: number) => applyField({ minute }), [applyField])
  const setSecond = useCallback((second: number) => applyField({ second }), [applyField])

  const shiftBy = useCallback(
    (direction: 'add' | 'subtract') => (unit: TimeUnit, by = DEFAULT_STEP) => {
      const delta = { [DURATION_UNIT[unit]]: by }
      const base = selected ?? MIDNIGHT
      update(direction === 'add' ? base.add(delta) : base.subtract(delta))
    },
    [selected, update],
  )

  const increment = useMemo(() => shiftBy('add'), [shiftBy])
  const decrement = useMemo(() => shiftBy('subtract'), [shiftBy])

  return {
    selected,
    select,
    hours,
    minutes,
    setHour,
    setMinute,
    setSecond,
    increment,
    decrement,
  }
}

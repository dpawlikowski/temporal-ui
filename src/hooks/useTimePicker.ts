import { useState, useCallback, useMemo } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import type { UseTimePickerOptions, UseTimePickerReturn } from '../types'

export function useTimePicker(options: UseTimePickerOptions = {}): UseTimePickerReturn {
  const {
    value,
    defaultValue,
    onChange,
    minuteStep = 1,
    hourStep = 1,
    hourCycle = 24,
  } = options

  const isControlled = value !== undefined

  const [internalSelected, setInternalSelected] = useState<Temporal.PlainTime | null>(
    defaultValue ?? null,
  )
  const selected = isControlled ? (value ?? null) : internalSelected

  const hours = useMemo(() => {
    const max = hourCycle === 12 ? 12 : 24
    const result: number[] = []
    for (let h = hourCycle === 12 ? 1 : 0; h < (hourCycle === 12 ? 13 : max); h += hourStep) {
      result.push(h)
    }
    return result
  }, [hourCycle, hourStep])

  const minutes = useMemo(() => {
    const result: number[] = []
    for (let m = 0; m < 60; m += minuteStep) result.push(m)
    return result
  }, [minuteStep])

  const update = useCallback(
    (time: Temporal.PlainTime) => {
      if (!isControlled) setInternalSelected(time)
      onChange?.(time)
    },
    [isControlled, onChange],
  )

  const select = useCallback((time: Temporal.PlainTime) => update(time), [update])

  const setHour = useCallback(
    (hour: number) => {
      const base = selected ?? Temporal.PlainTime.from({ hour: 0, minute: 0 })
      update(base.with({ hour }))
    },
    [selected, update],
  )

  const setMinute = useCallback(
    (minute: number) => {
      const base = selected ?? Temporal.PlainTime.from({ hour: 0, minute: 0 })
      update(base.with({ minute }))
    },
    [selected, update],
  )

  const setSecond = useCallback(
    (second: number) => {
      const base = selected ?? Temporal.PlainTime.from({ hour: 0, minute: 0 })
      update(base.with({ second }))
    },
    [selected, update],
  )

  const increment = useCallback(
    (unit: 'hour' | 'minute' | 'second', by = 1) => {
      const base = selected ?? Temporal.PlainTime.from({ hour: 0, minute: 0 })
      update(base.add({ [unit + 's']: by }))
    },
    [selected, update],
  )

  const decrement = useCallback(
    (unit: 'hour' | 'minute' | 'second', by = 1) => {
      const base = selected ?? Temporal.PlainTime.from({ hour: 0, minute: 0 })
      update(base.subtract({ [unit + 's']: by }))
    },
    [selected, update],
  )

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

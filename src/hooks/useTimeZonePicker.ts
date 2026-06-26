import { useState, useCallback, useMemo } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { getAllTimeZones } from '../utils/timezones'
import type { UseTimeZonePickerOptions, UseTimeZonePickerReturn } from '../types'

export function useTimeZonePicker(options: UseTimeZonePickerOptions = {}): UseTimeZonePickerReturn {
  const { value, defaultValue, onChange, filter, sourceDateTime } = options

  const isControlled = value !== undefined

  const [internalSelected, setInternalSelected] = useState<string | null>(
    defaultValue ?? null,
  )
  const selected = isControlled ? (value ?? null) : internalSelected

  const zones = useMemo(() => {
    const all = getAllTimeZones()
    return filter ? all.filter(filter) : all
  }, [filter])

  const select = useCallback(
    (tz: string) => {
      if (!isControlled) setInternalSelected(tz)
      onChange?.(tz)
    },
    [isControlled, onChange],
  )

  const convert = useCallback(
    (zdt: Temporal.ZonedDateTime): Temporal.ZonedDateTime => {
      if (!selected) return zdt
      return zdt.withTimeZone(selected)
    },
    [selected],
  )

  const currentDateTime = useMemo<Temporal.ZonedDateTime | null>(() => {
    if (!selected) return null
    if (sourceDateTime) return sourceDateTime.withTimeZone(selected)
    return Temporal.Now.zonedDateTimeISO(selected)
  }, [selected, sourceDateTime])

  return {
    zones,
    selected,
    select,
    currentDateTime,
    convert,
  }
}

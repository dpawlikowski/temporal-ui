import { Temporal } from '@js-temporal/polyfill'
import {
  MINUTES_IN_HOUR,
  NANOSECONDS_IN_SECOND,
  SECONDS_IN_MINUTE,
  TWO_DIGIT_PAD,
} from './constants'

const NANOSECONDS_IN_MINUTE = NANOSECONDS_IN_SECOND * SECONDS_IN_MINUTE

let cachedZones: string[] | null = null

export function getAllTimeZones(): string[] {
  if (cachedZones) return cachedZones
  try {
    cachedZones = Intl.supportedValuesOf('timeZone')
  } catch {
    // Fallback for environments that don't support Intl.supportedValuesOf
    cachedZones = ['Etc/UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris', 'Asia/Tokyo']
  }
  return cachedZones
}

export function getUTCOffset(tz: string, at?: Temporal.Instant): string {
  const instant = at ?? Temporal.Now.instant()
  const zonedDateTime = instant.toZonedDateTimeISO(tz)
  const offsetMinutes = zonedDateTime.offsetNanoseconds / NANOSECONDS_IN_MINUTE
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const absMinutes = Math.abs(offsetMinutes)
  const hours = pad(Math.floor(absMinutes / MINUTES_IN_HOUR))
  const minutes = pad(Math.floor(absMinutes % MINUTES_IN_HOUR))
  return `UTC${sign}${hours}:${minutes}`
}

/** Formats a number as a zero-padded two-digit string (e.g. `5` → `"05"`). */
function pad(value: number): string {
  return value.toString().padStart(TWO_DIGIT_PAD, '0')
}

export function formatTimeZoneLabel(tz: string): string {
  return `${tz.replace(/_/g, ' ')} (${getUTCOffset(tz)})`
}

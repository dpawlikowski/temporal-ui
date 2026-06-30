import { Temporal } from '@js-temporal/polyfill'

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
  const zdt = instant.toZonedDateTimeISO(tz)
  const offset = zdt.offsetNanoseconds / 1e9 / 60
  const sign = offset >= 0 ? '+' : '-'
  const abs = Math.abs(offset)
  const h = Math.floor(abs / 60).toString().padStart(2, '0')
  const m = Math.floor(abs % 60).toString().padStart(2, '0')
  return `UTC${sign}${h}:${m}`
}

export function formatTimeZoneLabel(tz: string): string {
  return `${tz.replace(/_/g, ' ')} (${getUTCOffset(tz)})`
}

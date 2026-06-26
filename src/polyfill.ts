declare const Temporal: typeof import('@js-temporal/polyfill').Temporal

let cached: typeof import('@js-temporal/polyfill').Temporal | null = null

export async function ensureTemporal(): Promise<typeof import('@js-temporal/polyfill').Temporal> {
  if (cached) return cached

  if (typeof Temporal !== 'undefined') {
    cached = Temporal
    return cached
  }

  const { Temporal: T } = await import('@js-temporal/polyfill')
  cached = T
  return cached
}

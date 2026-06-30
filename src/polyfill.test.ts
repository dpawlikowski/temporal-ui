import { describe, it, expect, beforeEach, vi } from 'vitest'

describe('ensureTemporal', () => {
  beforeEach(() => {
    // Reset module cache between tests so the cached variable is cleared
    vi.resetModules()
  })

  it('returns a Temporal object with expected shape', async () => {
    const { ensureTemporal } = await import('./polyfill')
    const T = await ensureTemporal()
    expect(T).toBeDefined()
    expect(typeof T.PlainDate.from).toBe('function')
    expect(typeof T.PlainTime.from).toBe('function')
    expect(typeof T.Now.plainDateISO).toBe('function')
  })

  it('returns the same reference on repeated calls (cache hit)', async () => {
    const { ensureTemporal } = await import('./polyfill')
    const T1 = await ensureTemporal()
    const T2 = await ensureTemporal()
    expect(T1).toBe(T2)
  })

  it('PlainDate arithmetic works through the returned Temporal', async () => {
    const { ensureTemporal } = await import('./polyfill')
    const T = await ensureTemporal()
    const d = T.PlainDate.from('2024-01-31')
    const next = d.add({ months: 1 })
    // Jan 31 + 1 month = Feb 29 (2024 is a leap year)
    expect(next.toString()).toBe('2024-02-29')
  })
})

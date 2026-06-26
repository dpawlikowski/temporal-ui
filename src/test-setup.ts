import { Temporal } from '@js-temporal/polyfill'

// Make Temporal available globally in test environment
Object.defineProperty(globalThis, 'Temporal', {
  value: Temporal,
  writable: false,
  configurable: true,
})

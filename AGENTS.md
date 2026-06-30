# CONTRIBUTING.md equivalent — Developer Guide

## Project Overview

`temporal-ui` is a **headless** React date/time picker library built exclusively on the [TC39 Temporal API](https://tc39.es/proposal-temporal/). Zero dependency on legacy `Date`, no Luxon/date-fns/moment. Ships hooks; consumers provide all UI/styling.

Target: Chrome 144+ (native Temporal) + older browsers via `@js-temporal/polyfill` (peer dependency, lazy-loaded, ~50 kB).

---

## Commands

```bash
# Install
pnpm install

# Dev (Storybook)
pnpm dev

# Build library (tsup)
pnpm build

# Tests (Vitest)
pnpm test
pnpm test --run               # single pass, no watch
pnpm test src/hooks/useDatePicker.test.ts   # single file

# Type check
pnpm typecheck

# Lint
pnpm lint
pnpm lint --fix
```

---

## Architecture

### Package structure

```
src/
  hooks/
    useDatePicker.ts         # PlainDate calendar grid
    useTimePicker.ts         # PlainTime with step/hourCycle
    useTimeZonePicker.ts     # ZonedDateTime + IANA tz list
    useDateRangePicker.ts    # [PlainDate, PlainDate] range
    useDateTimePicker.ts     # PlainDateTime (calendar + time combined)
    useCalendarKeyboard.ts   # ARIA keyboard navigation (prop-getters)
  utils/
    calendar.ts              # buildWeekGrid, getFirstDayOfWeek, helpers
    timezones.ts             # getAllTimeZones, getUTCOffset, formatTimeZoneLabel
    duration.ts              # daysBetween, clampDate
  polyfill.ts                # ensureTemporal() — lazy import('@js-temporal/polyfill')
  types.ts                   # all option + return types
  index.ts                   # public API re-exports
stories/                     # Storybook examples (not shipped)
```

### Headless pattern

Every hook returns **data + actions**, never JSX. Prop-getter hooks (`useCalendarKeyboard`) return functions that produce the correct HTML/ARIA attributes to spread onto elements.

### Temporal rules (critical)

- **Never use `new Date()`** anywhere in `src/`. All date math goes through Temporal.
- All Temporal objects are **immutable** — `.add()`, `.subtract()`, `.with()` return new objects; never mutate.
- Use `Temporal.Now.plainDateISO()` (or `plainDateTimeISO()`) for "today", never `new Date()`.
- Week grids: build with `PlainDate.add({ days: n })` from the first day of the week in the view month. Account for locale `firstDayOfWeek` via `Intl.Locale`.
- DST transitions: always use `ZonedDateTime` when wall-clock time matters; never convert via `PlainDateTime` round-trip unless the user explicitly wants "local" semantics.
- Duration arithmetic: `PlainDate.until(other, { largestUnit: 'day' })` returns a `Duration`; use `duration.days` etc. for comparisons.

### Polyfill loading

`@js-temporal/polyfill` is a **peer dependency** — consumers install it. `tsup` externalises it so it is never bundled. `src/polyfill.ts` provides `ensureTemporal()` for environments where native Temporal may not be available at call time.

### Build

`tsup` outputs:
- `dist/index.js` (ESM) + `dist/index.cjs` (CJS)
- `dist/index.d.ts` type declarations
- `@js-temporal/polyfill` and `react` are external — never bundled

### Testing

Vitest. Tests use `@js-temporal/polyfill` directly (no mocks needed — Temporal is pure/deterministic). For "today" tests, inject a `now` option rather than mocking globals.

```ts
// preferred pattern
useDatePicker({ now: Temporal.PlainDate.from('2025-03-15') })
```

---

## Key edge cases to watch

| Case | How to handle |
|---|---|
| February / leap years | `PlainDate.add` handles automatically — never hardcode month lengths |
| DST gaps (spring forward) | Use `ZonedDateTime.add` with `{ overflow: 'constrain' }` |
| Locale first-day-of-week | `new Intl.Locale(locale).weekInfo.firstDay` (Chrome 130+), fallback to Monday |
| Calendar systems | Default `iso8601`; expose `calendar` option for Intl calendars |
| `PlainYearMonth.toLocaleString` | Throws when locale calendar (e.g. `gregory`) differs from object's `iso8601`. **Fix:** call `.toPlainDate({ day: 1 }).toLocaleString(...)` instead |
| `ZonedDateTime.toLocaleString` | Does **not** accept a `timeZone` option — uses the instance's own tz. Passing `{ timeZone: '...' }` throws at runtime |
| `Intl.supportedValuesOf('timeZone')` | Does not include `'UTC'` in V8/Node — use `'Etc/UTC'`; the fallback list uses `'Etc/UTC'` accordingly |

---

## Public API surface (index.ts exports)

```ts
// Hooks
export { useDatePicker } from './hooks/useDatePicker'
export { useTimePicker } from './hooks/useTimePicker'
export { useTimeZonePicker } from './hooks/useTimeZonePicker'
export { useDateRangePicker } from './hooks/useDateRangePicker'
export { useDateTimePicker } from './hooks/useDateTimePicker'
export { useCalendarKeyboard } from './hooks/useCalendarKeyboard'

// Polyfill helper
export { ensureTemporal } from './polyfill'

// Utilities
export { daysBetween, clampDate } from './utils/duration'
export { getAllTimeZones, getUTCOffset, formatTimeZoneLabel } from './utils/timezones'
export { buildWeekGrid, getFirstDayOfWeek, isSameDay, isBefore, isAfter, isDateDisabled } from './utils/calendar'

// Types
export type { /* all option + return types */ } from './types'
export type { CalendarKeyboardOptions, CalendarKeyboardReturn } from './hooks/useCalendarKeyboard'
```

All hook types live in `src/types.ts` and are re-exported — consumers get full type safety without importing from internal paths.

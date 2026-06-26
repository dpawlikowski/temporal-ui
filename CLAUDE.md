# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

`temporal-ui` is a **headless** React date/time picker library built exclusively on the [TC39 Temporal API](https://tc39.es/proposal-temporal/). Zero dependency on legacy `Date`, no Luxon/date-fns/moment. Ships hooks; consumers provide all UI/styling.

Target: Chrome 144+ (native Temporal) + older browsers via `@js-temporal/polyfill` (lazy-loaded, ~50 kB).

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
    useDatePicker.ts       # PlainDate calendar logic
    useTimePicker.ts       # PlainTime / PlainDateTime logic
    useTimeZonePicker.ts   # ZonedDateTime + tz list
    useDateRangePicker.ts  # [PlainDate, PlainDate] range
  utils/
    calendar.ts            # week/month grid builders (pure Temporal)
    timezones.ts           # Intl.supportedValuesOf('timeZone') helpers
    duration.ts            # Duration arithmetic helpers
  polyfill.ts              # lazy import('@js-temporal/polyfill')
  index.ts                 # public API re-exports
stories/                   # Storybook examples (not shipped)
```

### Headless pattern

Every hook returns **data + actions**, never JSX. Example contract:

```ts
// useDatePicker
interface UseDatePickerReturn {
  // grid
  weeks: Temporal.PlainDate[][]   // 6×7 grid for current view month
  month: Temporal.PlainYearMonth
  // navigation
  goToMonth(month: Temporal.PlainYearMonth): void
  goToPrevMonth(): void
  goToNextMonth(): void
  // selection
  selected: Temporal.PlainDate | null
  select(date: Temporal.PlainDate): void
  isSelected(date: Temporal.PlainDate): boolean
  isToday(date: Temporal.PlainDate): boolean
  isOutsideMonth(date: Temporal.PlainDate): boolean
  // constraints
  isDisabled(date: Temporal.PlainDate): boolean  // min/max/disabledDates
}

useDatePicker(options: {
  value?: Temporal.PlainDate | null
  defaultValue?: Temporal.PlainDate
  onChange?: (date: Temporal.PlainDate) => void
  min?: Temporal.PlainDate
  max?: Temporal.PlainDate
  disabled?: Temporal.PlainDate[] | ((date: Temporal.PlainDate) => boolean)
  locale?: string   // BCP 47, passed to Temporal formatters
})
```

```ts
// useTimeZonePicker
interface UseTimeZonePickerReturn {
  zones: string[]                    // Intl.supportedValuesOf('timeZone')
  selected: string | null            // IANA tz id
  select(tz: string): void
  currentDateTime: Temporal.ZonedDateTime | null
  // converts any ZonedDateTime to selected tz
  convert(zdt: Temporal.ZonedDateTime): Temporal.ZonedDateTime
}
```

### Temporal rules (critical)

- **Never use `new Date()`** anywhere in `src/`. All date math goes through Temporal.
- All Temporal objects are **immutable** — `.add()`, `.subtract()`, `.with()` return new objects; never mutate.
- Use `Temporal.Now.plainDateISO()` (or `plainDateTimeISO()`) for "today", never `new Date()`.
- Week grids: build with `PlainDate.add({ days: n })` from the first day of the week in the view month. Account for locale `firstDayOfWeek` via `Intl.Locale`.
- DST transitions: always use `ZonedDateTime` when wall-clock time matters; never convert via `PlainDateTime` round-trip unless the user explicitly wants "local" semantics.
- Duration arithmetic: `PlainDate.until(other, { largestUnit: 'day' })` returns a `Duration`; use `duration.days` etc. for comparisons.

### Polyfill loading

`src/polyfill.ts` checks `typeof Temporal !== 'undefined'` and lazy-imports the polyfill only when absent. Hooks must await `ensureTemporal()` before using any Temporal type. The polyfill is **never bundled** into the main entry — it's a dynamic import kept out of the critical path.

```ts
// src/polyfill.ts
export async function ensureTemporal(): Promise<typeof Temporal> {
  if (typeof Temporal !== 'undefined') return Temporal;
  const { Temporal: T } = await import('@js-temporal/polyfill');
  return T;
}
```

### Build

`tsup` outputs:
- `dist/index.js` (ESM) + `dist/index.cjs` (CJS)
- `dist/index.d.ts` type declarations
- Polyfill excluded from bundle (dynamic import preserved)

React and `@js-temporal/polyfill` are `peerDependencies` / `external` in tsup config.

### Testing

Vitest. Tests use the `@js-temporal/polyfill` directly (no mocks needed — Temporal is pure/deterministic). For "today" tests, inject a `now` option rather than mocking globals.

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
| Polyfill size | Dynamic import only; Storybook can eagerly import it for DX |
| `PlainYearMonth.toLocaleString` | Throws when locale calendar (e.g. `gregory`) differs from object's `iso8601`. **Fix:** call `.toPlainDate({ day: 1 }).toLocaleString(...)` instead |
| `ZonedDateTime.toLocaleString` | Does **not** accept a `timeZone` option — uses the instance's own tz. Passing `{ timeZone: '...' }` throws at runtime |
| `Intl.supportedValuesOf('timeZone')` | Does not include `'UTC'` in V8/Node — use `'Etc/UTC'` check or just check zone list membership |

---

## Public API surface (index.ts exports)

```ts
export { useDatePicker } from './hooks/useDatePicker'
export { useTimePicker } from './hooks/useTimePicker'
export { useTimeZonePicker } from './hooks/useTimeZonePicker'
export { useDateRangePicker } from './hooks/useDateRangePicker'
export { ensureTemporal } from './polyfill'
export type { /* all option + return types */ } from './types'
```

Types for all hook options and return values live in `src/types.ts` and are re-exported — consumers get full type safety without importing from internal paths.

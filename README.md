# temporal-ui

Headless date/time picker hooks built entirely on the [TC39 Temporal API](https://tc39.es/proposal-temporal/). Zero `Date`, zero Luxon/date-fns/moment.

> **Why now?** Temporal shipped natively in Chrome 144+ (January 2026). Every existing picker still runs on the broken legacy `Date`. This is the first headless library built for the new API — no date math hacks, no timezone bugs, no "February 30th" surprises.

## Features

- **`useDatePicker`** — `Temporal.PlainDate` calendar grid with min/max/disabled
- **`useTimePicker`** — `Temporal.PlainTime` with step, hour cycle (12/24), spin & quick-select
- **`useDateTimePicker`** — combined `Temporal.PlainDateTime` (calendar + time in one hook)
- **`useDateRangePicker`** — `[PlainDate, PlainDate]` range with click-to-extend
- **`useTimeZonePicker`** — searchable IANA zone list with live `ZonedDateTime` conversion
- **Headless** — hooks return data + callbacks, you provide all UI/styling
- **Temporal-native** — immutable objects, correct DST handling, zero `Date` calls
- **Polyfill included** — lazy-loaded `@js-temporal/polyfill` for pre-Chrome-144 browsers (~50 kB, not bundled)

## Install

```bash
npm install temporal-ui
# peer dependencies:
npm install react @js-temporal/polyfill
```

`@js-temporal/polyfill` is a peer dependency — install it alongside `temporal-ui`. On Chrome 144+ with native Temporal support it is never loaded at runtime (the build keeps it external, not bundled).

## Quick start

```tsx
import { useDatePicker } from 'temporal-ui'
import { Temporal } from '@js-temporal/polyfill' // or native Temporal

function MyCalendar() {
  const {
    weeks, month,
    goToPrevMonth, goToNextMonth,
    select, selected,
    isSelected, isToday, isOutsideMonth, isDisabled,
  } = useDatePicker({
    onChange: (date) => console.log(date.toString()), // '2024-03-15'
  })

  return (
    <div>
      <button onClick={goToPrevMonth}>‹</button>
      <span>{month.toString()}</span>
      <button onClick={goToNextMonth}>›</button>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
        {weeks.flat().map((date, i) => (
          <button
            key={i}
            disabled={isDisabled(date)}
            onClick={() => select(date)}
            style={{
              fontWeight: isToday(date) ? 'bold' : 'normal',
              background: isSelected(date) ? 'blue' : 'transparent',
              opacity: isOutsideMonth(date) ? 0.3 : 1,
            }}
          >
            {date.day}
          </button>
        ))}
      </div>
    </div>
  )
}
```

## Hooks

### `useDatePicker`

```ts
useDatePicker(options?: {
  value?: Temporal.PlainDate | null        // controlled
  defaultValue?: Temporal.PlainDate        // uncontrolled initial
  onChange?: (date: Temporal.PlainDate) => void
  min?: Temporal.PlainDate
  max?: Temporal.PlainDate
  disabled?: Temporal.PlainDate[] | ((date: Temporal.PlainDate) => boolean)
  locale?: string                          // BCP 47, e.g. 'pl-PL'
  now?: Temporal.PlainDate                 // override "today" (useful in tests)
}): UseDatePickerReturn
```

Returns a 6×7 `weeks: Temporal.PlainDate[][]` grid plus helpers: `isSelected`, `isToday`, `isOutsideMonth`, `isDisabled`, `select`, navigation.

---

### `useTimePicker`

```ts
useTimePicker(options?: {
  value?: Temporal.PlainTime | null
  defaultValue?: Temporal.PlainTime
  onChange?: (time: Temporal.PlainTime) => void
  minuteStep?: number   // default 1
  hourStep?: number     // default 1
  hourCycle?: 12 | 24  // default 24
}): UseTimePickerReturn
```

Returns `hours[]`, `minutes[]`, `setHour`, `setMinute`, `setSecond`, `increment`, `decrement`.

---

### `useDateTimePicker`

```ts
useDateTimePicker(options?: {
  value?: Temporal.PlainDateTime | null
  defaultValue?: Temporal.PlainDateTime
  onChange?: (dt: Temporal.PlainDateTime) => void
  minuteStep?: number
  // + same min/max/disabled/locale as useDatePicker
}): UseDateTimePickerReturn
```

Combines calendar grid (`selectDate`) and time controls (`setHour`, `setMinute`, `setSecond`) into a single `Temporal.PlainDateTime` value. Preserves existing time when navigating days.

---

### `useDateRangePicker`

```ts
useDateRangePicker(options?: {
  value?: { start: Temporal.PlainDate | null; end: Temporal.PlainDate | null }
  onChange?: (range: DateRange) => void
  // + min/max/disabled/locale
}): UseDateRangePickerReturn
```

First `select(date)` call sets start, second sets end (auto-swaps if needed), third resets. Returns `isRangeStart`, `isRangeEnd`, `isInRange`.

---

### `useTimeZonePicker`

```ts
useTimeZonePicker(options?: {
  value?: string | null             // IANA tz id
  defaultValue?: string
  onChange?: (tz: string) => void
  filter?: (tz: string) => boolean  // narrow zone list
  sourceDateTime?: Temporal.ZonedDateTime
}): UseTimeZonePickerReturn
```

Returns full `zones: string[]` (from `Intl.supportedValuesOf('timeZone')`), `select`, `convert(zdt)`, and `currentDateTime` — the `sourceDateTime` (or `Temporal.Now`) in the selected zone.

---

### `useCalendarKeyboard`

Adds ARIA-compliant keyboard navigation to any calendar grid. Designed to compose with `useDatePicker` or `useDateRangePicker`.

```ts
useCalendarKeyboard(options: {
  focused: Temporal.PlainDate         // currently keyboard-focused cell
  onFocusChange: (date: Temporal.PlainDate) => void
  onSelect: (date: Temporal.PlainDate) => void
  onEscape?: () => void               // called on Escape key
  min?: Temporal.PlainDate
  max?: Temporal.PlainDate
  disabled?: Temporal.PlainDate[] | ((date: Temporal.PlainDate) => boolean)
}): CalendarKeyboardReturn
```

Spread the returned prop-getters onto your DOM elements:

```tsx
const { getGridProps, getDayProps, focused } = useCalendarKeyboard({
  focused,
  onFocusChange: setFocused,
  onSelect: select,
})

return (
  <div {...getGridProps()}>
    {weeks.flat().map((date) => (
      <button key={date.toString()} {...getDayProps(date)}>
        {date.day}
      </button>
    ))}
  </div>
)
```

**Key bindings:**

| Key | Action |
|---|---|
| `←` / `→` | Move focus ±1 day (skips disabled) |
| `↑` / `↓` | Move focus ±1 week |
| `PageUp` / `PageDown` | Move focus ±1 month |
| `Shift+PageUp/Down` | Move focus ±1 year |
| `Home` / `End` | Start / end of current week |
| `Enter` / `Space` | Select focused date |
| `Escape` | Call `onEscape` |

---

## Utilities

The following helpers are exported for consumers building custom UIs:

```ts
import {
  daysBetween,        // (start, end) → number of days
  clampDate,          // (date, min?, max?) → PlainDate
  getAllTimeZones,     // () → string[]  (cached Intl list)
  getUTCOffset,       // (tz, instant?) → 'UTC+02:00'
  formatTimeZoneLabel,// (tz) → 'Europe/Warsaw (UTC+02:00)'
  buildWeekGrid,      // (month, locale?) → PlainDate[][]
  getFirstDayOfWeek,  // (locale) → 0 (Mon)…6 (Sun)
  isSameDay,
  isBefore,
  isAfter,
  isDateDisabled,
} from 'temporal-ui'
```

---

## Controlled vs uncontrolled

All hooks support both patterns, matching React's native form element convention:

```tsx
// Uncontrolled (internal state)
<MyPicker defaultValue={Temporal.PlainDate.from('2024-01-01')} onChange={log} />

// Controlled (you own state)
const [date, setDate] = useState<Temporal.PlainDate | null>(null)
<MyPicker value={date} onChange={setDate} />
```

## Testing

Inject `now` to avoid mocking globals:

```ts
const { result } = renderHook(() =>
  useDatePicker({ now: Temporal.PlainDate.from('2024-03-15') })
)
```

## Why no `Date`?

`Temporal.PlainDate.add({ months: 1 })` always returns the correct last day of the next month. `new Date(2024, 0, 31); date.setMonth(1)` gives you March 2nd. The old API is broken by design — Temporal isn't.

## Browser support

| Browser | Temporal |
|---|---|
| Chrome 144+ | Native |
| Firefox, Safari, older Chrome | Auto-polyfill (lazy, ~50 kB) |

## License

MIT

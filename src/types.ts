import type React from 'react'
import type { Temporal } from '@js-temporal/polyfill'

// ─── Shared ───────────────────────────────────────────────────────────────────

/**
 * Prop getters shared by every calendar-grid-based hook (`useDatePicker`,
 * `useDateTimePicker`, `useDateRangePicker`) and by `useCalendarKeyboard`
 * itself, which implements them.
 */
export interface CalendarPropGetters {
  getGridProps: () => {
    role: 'grid'
    'aria-label': string
    onKeyDown: (e: React.KeyboardEvent) => void
    tabIndex: number
  }
  getDayProps: (date: Temporal.PlainDate) => {
    id: string
    role: 'gridcell'
    tabIndex: number
    'aria-selected': boolean
    'aria-disabled': boolean
    onClick: () => void
  }
  getLiveRegionProps: () => {
    role: 'status'
    'aria-live': 'polite'
    'aria-atomic': true
  }
}

// ─── useDatePicker ────────────────────────────────────────────────────────────

export interface UseDatePickerOptions {
  value?: Temporal.PlainDate | null
  defaultValue?: Temporal.PlainDate
  onChange?: (date: Temporal.PlainDate) => void
  min?: Temporal.PlainDate
  max?: Temporal.PlainDate
  disabled?: Temporal.PlainDate[] | ((date: Temporal.PlainDate) => boolean)
  locale?: string
  /** Overrides the locale's first day of week. 0=Sunday…6=Saturday */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** Override "today" — useful in tests */
  now?: Temporal.PlainDate
}

export interface UseDatePickerReturn extends CalendarPropGetters {
  // Grid
  weeks: Temporal.PlainDate[][]
  month: Temporal.PlainYearMonth
  // Navigation
  goToMonth: (month: Temporal.PlainYearMonth) => void
  goToPrevMonth: () => void
  goToNextMonth: () => void
  // Selection
  selected: Temporal.PlainDate | null
  select: (date: Temporal.PlainDate) => void
  isSelected: (date: Temporal.PlainDate) => boolean
  isToday: (date: Temporal.PlainDate) => boolean
  isOutsideMonth: (date: Temporal.PlainDate) => boolean
  isDisabled: (date: Temporal.PlainDate) => boolean
  // Keyboard navigation
  focused: Temporal.PlainDate
  setFocused: (date: Temporal.PlainDate) => void
  isFocused: (date: Temporal.PlainDate) => boolean
  announcement: string
}

// ─── useTimePicker ────────────────────────────────────────────────────────────

export interface UseTimePickerOptions {
  value?: Temporal.PlainTime | null
  defaultValue?: Temporal.PlainTime
  onChange?: (time: Temporal.PlainTime) => void
  /** Minute step, default 1 */
  minuteStep?: number
  /** Hour step, default 1 */
  hourStep?: number
  /** 12 or 24, default 24 */
  hourCycle?: 12 | 24
}

export interface UseTimePickerReturn {
  selected: Temporal.PlainTime | null
  select: (time: Temporal.PlainTime) => void
  hours: number[]
  minutes: number[]
  setHour: (hour: number) => void
  setMinute: (minute: number) => void
  setSecond: (second: number) => void
  increment: (unit: 'hour' | 'minute' | 'second', by?: number) => void
  decrement: (unit: 'hour' | 'minute' | 'second', by?: number) => void
}

// ─── useTimeZonePicker ────────────────────────────────────────────────────────

export interface UseTimeZonePickerOptions {
  value?: string | null
  defaultValue?: string
  onChange?: (tz: string) => void
  /** Filter available zones — defaults to all IANA zones */
  filter?: (tz: string) => boolean
  /** Source ZonedDateTime to convert when zone changes */
  sourceDateTime?: Temporal.ZonedDateTime
}

export interface UseTimeZonePickerReturn {
  zones: string[]
  selected: string | null
  select: (tz: string) => void
  currentDateTime: Temporal.ZonedDateTime | null
  convert: (zdt: Temporal.ZonedDateTime) => Temporal.ZonedDateTime
}

// ─── useDateRangePicker ───────────────────────────────────────────────────────

export type DateRange = {
  start: Temporal.PlainDate | null
  end: Temporal.PlainDate | null
}

export interface UseDateRangePickerOptions {
  value?: DateRange
  defaultValue?: DateRange
  onChange?: (range: DateRange) => void
  min?: Temporal.PlainDate
  max?: Temporal.PlainDate
  disabled?: Temporal.PlainDate[] | ((date: Temporal.PlainDate) => boolean)
  locale?: string
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  now?: Temporal.PlainDate
}

// ─── useDateTimePicker ───────────────────────────────────────────────────────

export interface UseDateTimePickerOptions extends Omit<UseDatePickerOptions, 'value' | 'defaultValue' | 'onChange'> {
  value?: Temporal.PlainDateTime | null
  defaultValue?: Temporal.PlainDateTime
  onChange?: (dt: Temporal.PlainDateTime) => void
  minuteStep?: number
}

export interface UseDateTimePickerReturn extends CalendarPropGetters {
  weeks: Temporal.PlainDate[][]
  month: Temporal.PlainYearMonth
  goToMonth: (month: Temporal.PlainYearMonth) => void
  goToPrevMonth: () => void
  goToNextMonth: () => void
  isSelected: (date: Temporal.PlainDate) => boolean
  isToday: (date: Temporal.PlainDate) => boolean
  isOutsideMonth: (date: Temporal.PlainDate) => boolean
  isDisabled: (date: Temporal.PlainDate) => boolean
  selectDate: (date: Temporal.PlainDate) => void
  setHour: (hour: number) => void
  setMinute: (minute: number) => void
  setSecond: (second: number) => void
  selected: Temporal.PlainDateTime | null
  select: (dt: Temporal.PlainDateTime) => void
  // Keyboard navigation
  focused: Temporal.PlainDate
  setFocused: (date: Temporal.PlainDate) => void
  isFocused: (date: Temporal.PlainDate) => boolean
  announcement: string
}

// ─── useDateRangePicker ───────────────────────────────────────────────────────

export interface UseDateRangePickerReturn extends CalendarPropGetters {
  weeks: Temporal.PlainDate[][]
  month: Temporal.PlainYearMonth
  goToMonth: (month: Temporal.PlainYearMonth) => void
  goToPrevMonth: () => void
  goToNextMonth: () => void
  range: DateRange
  select: (date: Temporal.PlainDate) => void
  isSelected: (date: Temporal.PlainDate) => boolean
  isRangeStart: (date: Temporal.PlainDate) => boolean
  isRangeEnd: (date: Temporal.PlainDate) => boolean
  isInRange: (date: Temporal.PlainDate) => boolean
  isToday: (date: Temporal.PlainDate) => boolean
  isOutsideMonth: (date: Temporal.PlainDate) => boolean
  isDisabled: (date: Temporal.PlainDate) => boolean
  // Hover preview — highlights the would-be range while only `start` is set
  hoveredDate: Temporal.PlainDate | null
  onDateHover: (date: Temporal.PlainDate | null) => void
  isInHoverPreview: (date: Temporal.PlainDate) => boolean
  // Keyboard navigation
  focused: Temporal.PlainDate
  setFocused: (date: Temporal.PlainDate) => void
  isFocused: (date: Temporal.PlainDate) => boolean
  announcement: string
}

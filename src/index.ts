export { useDatePicker } from './hooks/useDatePicker'
export { useCalendarKeyboard } from './hooks/useCalendarKeyboard'
export type { CalendarKeyboardOptions, CalendarKeyboardReturn } from './hooks/useCalendarKeyboard'
export { useTimePicker } from './hooks/useTimePicker'
export { useTimeZonePicker } from './hooks/useTimeZonePicker'
export { useDateRangePicker } from './hooks/useDateRangePicker'
export { useDateTimePicker } from './hooks/useDateTimePicker'
export { ensureTemporal } from './polyfill'

// Utilities — useful for consumers building custom UIs
export { daysBetween, clampDate } from './utils/duration'
export { getAllTimeZones, getUTCOffset, formatTimeZoneLabel } from './utils/timezones'
export { buildWeekGrid, getFirstDayOfWeek, isSameDay, isBefore, isAfter, isDateDisabled } from './utils/calendar'
export { MIDNIGHT, buildHourOptions, buildMinuteOptions } from './utils/time'
export type { HourCycle } from './utils/time'

export type {
  UseDatePickerOptions,
  UseDatePickerReturn,
  UseTimePickerOptions,
  UseTimePickerReturn,
  UseTimeZonePickerOptions,
  UseTimeZonePickerReturn,
  UseDateRangePickerOptions,
  UseDateRangePickerReturn,
  UseDateTimePickerOptions,
  UseDateTimePickerReturn,
  DateRange,
} from './types'

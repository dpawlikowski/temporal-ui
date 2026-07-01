import type React from 'react'
import { useCallback } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { isDateDisabled } from '../utils/calendar'
import { clampDate } from '../utils/duration'

export interface CalendarKeyboardOptions {
  focused: Temporal.PlainDate
  onFocusChange: (date: Temporal.PlainDate) => void
  onSelect: (date: Temporal.PlainDate) => void
  onEscape?: () => void
  min?: Temporal.PlainDate
  max?: Temporal.PlainDate
  disabled?: Temporal.PlainDate[] | ((date: Temporal.PlainDate) => boolean)
  /** Locale used for the grid's aria-label, default 'en-US' */
  locale?: string
}

export interface CalendarKeyboardReturn {
  /** Spread onto the calendar grid container */
  getGridProps: () => {
    role: 'grid'
    'aria-label': string
    onKeyDown: (e: React.KeyboardEvent) => void
    tabIndex: number
  }
  /** Spread onto each day cell */
  getDayProps: (date: Temporal.PlainDate) => {
    id: string
    role: 'gridcell'
    tabIndex: number
    'aria-selected': boolean
    'aria-disabled': boolean
    onClick: () => void
  }
  /** The currently keyboard-focused date */
  focused: Temporal.PlainDate
  /** Human-readable label for the focused date — render inside a live region so screen readers announce focus moves */
  announcement: string
  /** Spread onto an element wrapping `announcement` (e.g. a visually-hidden `<div>`) */
  getLiveRegionProps: () => {
    role: 'status'
    'aria-live': 'polite'
    'aria-atomic': true
  }
}

function dateId(date: Temporal.PlainDate): string {
  return `day-${date.toString()}`
}

export function useCalendarKeyboard(opts: CalendarKeyboardOptions): CalendarKeyboardReturn {
  const { focused, onFocusChange, onSelect, onEscape, min, max, disabled, locale = 'en-US' } = opts

  // Moves focus by `delta`, clamped to min/max. Individually-disabled dates
  // (via the `disabled` predicate/array) stay keyboard-focusable — only
  // *selection* is blocked for them — matching react-aria's calendar behavior
  // so screen-reader users can still discover why a date is unavailable.
  const move = useCallback(
    (delta: Temporal.DurationLike) => {
      const candidate = focused.add(delta)
      const clamped = clampDate(candidate, min, max)
      if (Temporal.PlainDate.compare(clamped, focused) !== 0) onFocusChange(clamped)
    },
    [focused, onFocusChange, min, max],
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault()
          move({ days: 1 })
          break
        case 'ArrowLeft':
          e.preventDefault()
          move({ days: -1 })
          break
        case 'ArrowDown':
          e.preventDefault()
          move({ weeks: 1 })
          break
        case 'ArrowUp':
          e.preventDefault()
          move({ weeks: -1 })
          break
        case 'PageDown':
          e.preventDefault()
          move(e.shiftKey ? { years: 1 } : { months: 1 })
          break
        case 'PageUp':
          e.preventDefault()
          move(e.shiftKey ? { years: -1 } : { months: -1 })
          break
        case 'Home':
          e.preventDefault()
          // Move to start of week
          move({ days: -(focused.dayOfWeek - 1) })
          break
        case 'End':
          e.preventDefault()
          // Move to end of week
          move({ days: 7 - focused.dayOfWeek })
          break
        case 'Enter':
        case ' ':
          e.preventDefault()
          if (!isDateDisabled(focused, disabled, min, max)) {
            onSelect(focused)
          }
          break
        case 'Escape':
          e.preventDefault()
          onEscape?.()
          break
      }
    },
    [focused, move, onSelect, onEscape, disabled, min, max],
  )

  const getGridProps = useCallback(
    () => ({
      role: 'grid' as const,
      'aria-label': `Calendar, ${focused.toLocaleString(locale, { month: 'long', year: 'numeric' })}`,
      onKeyDown: handleKeyDown,
      tabIndex: 0,
    }),
    [handleKeyDown, focused, locale],
  )

  const getDayProps = useCallback(
    (date: Temporal.PlainDate) => ({
      id: dateId(date),
      role: 'gridcell' as const,
      tabIndex: Temporal.PlainDate.compare(date, focused) === 0 ? 0 : -1,
      'aria-selected': false, // caller overlays their own isSelected
      'aria-disabled': isDateDisabled(date, disabled, min, max),
      onClick: () => {
        onFocusChange(date)
        if (!isDateDisabled(date, disabled, min, max)) onSelect(date)
      },
    }),
    [focused, disabled, min, max, onSelect, onFocusChange],
  )

  const announcement = focused.toLocaleString(locale, { dateStyle: 'full' })

  const getLiveRegionProps = useCallback(
    () => ({
      role: 'status' as const,
      'aria-live': 'polite' as const,
      'aria-atomic': true as const,
    }),
    [],
  )

  return { getGridProps, getDayProps, focused, announcement, getLiveRegionProps }
}

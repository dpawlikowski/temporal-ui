import type React from 'react'
import { useCallback } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { dayOfWeekIndex, isDateDisabled } from '../utils/calendar'
import { clampDate } from '../utils/duration'
import { DAYS_IN_WEEK } from '../utils/constants'
import type { CalendarPropGetters } from '../types'

const DEFAULT_LOCALE = 'en-US'

/** Prefix for the DOM id assigned to each day cell, e.g. `day-2024-03-15`. */
const DAY_ID_PREFIX = 'day-'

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
  /**
   * First day of the week (Sunday-first: 0=Sun…6=Sat). Must match the grid's
   * own `weekStartsOn` so Home/End land on the visible first/last cell of the row.
   */
  weekStartsOn?: number
}

export interface CalendarKeyboardReturn extends CalendarPropGetters {
  /** The currently keyboard-focused date */
  focused: Temporal.PlainDate
  /** Human-readable label for the focused date — render inside a live region so screen readers announce focus moves */
  announcement: string
}

function dateId(date: Temporal.PlainDate): string {
  return `${DAY_ID_PREFIX}${date.toString()}`
}

export function useCalendarKeyboard(opts: CalendarKeyboardOptions): CalendarKeyboardReturn {
  const { focused, onFocusChange, onSelect, onEscape, min, max, disabled, locale = DEFAULT_LOCALE, weekStartsOn } = opts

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
        case 'Home': {
          e.preventDefault()
          // Move to the first cell of the focused week, honouring weekStartsOn.
          const offset = dayOfWeekIndex(focused, locale, weekStartsOn)
          move({ days: -offset })
          break
        }
        case 'End': {
          e.preventDefault()
          // Move to the last cell of the focused week, honouring weekStartsOn.
          const offset = dayOfWeekIndex(focused, locale, weekStartsOn)
          move({ days: DAYS_IN_WEEK - 1 - offset })
          break
        }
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
    [focused, move, onSelect, onEscape, disabled, min, max, locale, weekStartsOn],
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

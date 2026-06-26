import { useCallback, useRef } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { isDateDisabled } from '../utils/calendar'

export interface CalendarKeyboardOptions {
  focused: Temporal.PlainDate
  onFocusChange: (date: Temporal.PlainDate) => void
  onSelect: (date: Temporal.PlainDate) => void
  onEscape?: () => void
  min?: Temporal.PlainDate
  max?: Temporal.PlainDate
  disabled?: Temporal.PlainDate[] | ((date: Temporal.PlainDate) => boolean)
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
}

function dateId(date: Temporal.PlainDate): string {
  return `day-${date.toString()}`
}

function findNextEnabled(
  start: Temporal.PlainDate,
  delta: Temporal.DurationLike,
  disabled: CalendarKeyboardOptions['disabled'],
  min: Temporal.PlainDate | undefined,
  max: Temporal.PlainDate | undefined,
  maxSteps = 365,
): Temporal.PlainDate | null {
  let candidate = start.add(delta)
  for (let i = 0; i < maxSteps; i++) {
    if (!isDateDisabled(candidate, disabled, min, max)) return candidate
    candidate = candidate.add(delta)
  }
  return null
}

export function useCalendarKeyboard(opts: CalendarKeyboardOptions): CalendarKeyboardReturn {
  const { focused, onFocusChange, onSelect, onEscape, min, max, disabled } = opts
  const containerRef = useRef<HTMLElement | null>(null)

  const move = useCallback(
    (delta: Temporal.DurationLike) => {
      const next = findNextEnabled(focused, delta, disabled, min, max)
      if (next) onFocusChange(next)
    },
    [focused, onFocusChange, disabled, min, max],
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
      'aria-label': `Calendar, ${focused.toLocaleString('en-US', { month: 'long', year: 'numeric' })}`,
      onKeyDown: handleKeyDown,
      tabIndex: 0,
    }),
    [handleKeyDown, focused],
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

  return { getGridProps, getDayProps, focused }
}

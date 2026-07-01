import React from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { useDatePicker } from '../hooks/useDatePicker'

interface Props {
  value?: Temporal.PlainDate | null
  onChange?: (date: Temporal.PlainDate) => void
  min?: Temporal.PlainDate
  max?: Temporal.PlainDate
  disabled?: Temporal.PlainDate[] | ((date: Temporal.PlainDate) => boolean)
  locale?: string
}

const DAY_NAMES = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

export function DatePickerExample({ value, onChange, min, max, disabled, locale = 'en-US' }: Props) {
  const {
    weeks,
    month,
    goToPrevMonth,
    goToNextMonth,
    isSelected,
    isFocused,
    isToday,
    isOutsideMonth,
    isDisabled,
    getGridProps,
    getDayProps,
    announcement,
    getLiveRegionProps,
  } = useDatePicker({ value, onChange, min, max, disabled, locale })

  // PlainYearMonth.toLocaleString fails when locale calendar differs from iso8601
  // Use PlainDate instead to avoid the calendar conflict
  const monthLabel = month.toPlainDate({ day: 1 }).toLocaleString(locale, { month: 'long', year: 'numeric' })

  return (
    <div style={styles.calendar}>
      <div style={styles.header}>
        <button style={styles.navBtn} onClick={goToPrevMonth} aria-label="Previous month">‹</button>
        <span style={styles.monthLabel}>{monthLabel}</span>
        <button style={styles.navBtn} onClick={goToNextMonth} aria-label="Next month">›</button>
      </div>

      {/* getGridProps wires up keyboard navigation (arrows, Enter, Escape, Page Up/Down) */}
      <div {...getGridProps()} style={styles.grid}>
        {DAY_NAMES.map((d) => (
          <div key={d} role="columnheader" style={styles.dayName}>{d}</div>
        ))}
        {weeks.flat().map((date, i) => {
          const outside = isOutsideMonth(date)
          const today = isToday(date)
          const sel = isSelected(date)
          const focused = isFocused(date)
          const dis = isDisabled(date)

          return (
            <button
              key={i}
              {...getDayProps(date)}
              aria-label={date.toLocaleString(locale, { dateStyle: 'long' })}
              aria-pressed={sel}
              aria-current={today ? 'date' : undefined}
              style={{
                ...styles.day,
                ...(outside ? styles.dayOutside : {}),
                ...(today && !sel ? styles.dayToday : {}),
                ...(sel ? styles.daySelected : {}),
                ...(focused && !sel ? styles.dayFocused : {}),
                ...(dis ? styles.dayDisabled : {}),
              }}
            >
              {date.day}
            </button>
          )
        })}
      </div>

      {/* Visually-hidden live region — announces focus moves to screen readers */}
      <div {...getLiveRegionProps()} style={styles.srOnly}>{announcement}</div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  calendar: {
    display: 'inline-block',
    fontFamily: 'system-ui, sans-serif',
    fontSize: 14,
    userSelect: 'none',
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    padding: '16px',
    boxShadow: '0 4px 16px rgba(0,0,0,.08)',
    minWidth: 280,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  monthLabel: {
    fontWeight: 600,
    fontSize: 15,
    color: '#1a202c',
  },
  navBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: 20,
    color: '#4a5568',
    padding: '4px 8px',
    borderRadius: 6,
    lineHeight: 1,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: 2,
    outline: 'none',
  },
  dayName: {
    textAlign: 'center',
    fontWeight: 600,
    color: '#718096',
    fontSize: 12,
    padding: '4px 0 8px',
  },
  day: {
    width: 36,
    height: 36,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
    background: 'transparent',
    borderRadius: 8,
    cursor: 'pointer',
    color: '#2d3748',
    fontFamily: 'inherit',
    fontSize: 13,
    transition: 'background 120ms, color 120ms',
  },
  dayOutside: { color: '#cbd5e0' },
  dayToday: { background: '#ebf8ff', color: '#2b6cb0', fontWeight: 700 },
  daySelected: { background: '#4299e1', color: '#fff', fontWeight: 700 },
  dayFocused: { outline: '2px solid #4299e1', outlineOffset: 1 },
  dayDisabled: { opacity: 0.35, cursor: 'not-allowed' },
  srOnly: {
    position: 'absolute',
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    border: 0,
  },
}

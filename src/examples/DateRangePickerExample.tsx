import React from 'react'
import { useDateRangePicker } from '../hooks/useDateRangePicker'
import type { DateRange } from '../types'

interface Props {
  value?: DateRange
  onChange?: (range: DateRange) => void
  locale?: string
}

const DAY_NAMES = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

export function DateRangePickerExample({ value, onChange, locale = 'en-US' }: Props) {
  const {
    weeks,
    month,
    goToPrevMonth,
    goToNextMonth,
    range,
    isSelected,
    isRangeStart,
    isRangeEnd,
    isInRange,
    isFocused,
    isToday,
    isOutsideMonth,
    isDisabled,
    onDateHover,
    isInHoverPreview,
    getGridProps,
    getDayProps,
  } = useDateRangePicker({ value, onChange, locale })

  const monthLabel = month.toPlainDate({ day: 1 }).toLocaleString(locale, { month: 'long', year: 'numeric' })

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', fontSize: 14 }}>
      <div style={styles.calendar}>
        <div style={styles.header}>
          <button style={styles.navBtn} onClick={goToPrevMonth}>‹</button>
          <span style={styles.monthLabel}>{monthLabel}</span>
          <button style={styles.navBtn} onClick={goToNextMonth}>›</button>
        </div>

        {/* getGridProps wires up keyboard navigation (arrows, Enter, Escape, Page Up/Down) */}
        <div {...getGridProps()} style={styles.grid} onMouseLeave={() => onDateHover(null)}>
          {DAY_NAMES.map((d) => (
            <div key={d} role="columnheader" style={styles.dayName}>{d}</div>
          ))}
          {weeks.flat().map((date, i) => {
            const outside = isOutsideMonth(date)
            const today = isToday(date)
            const sel = isSelected(date)
            const inRange = isInRange(date)
            const preview = isInHoverPreview(date)
            const start = isRangeStart(date)
            const end = isRangeEnd(date)
            const disabled = isDisabled(date)
            const focused = isFocused(date)

            return (
              <button
                key={i}
                {...getDayProps(date)}
                onMouseEnter={() => onDateHover(date)}
                aria-label={date.toLocaleString(locale, { dateStyle: 'long' })}
                style={{
                  ...styles.day,
                  ...(outside ? styles.dayOutside : {}),
                  ...(today && !sel ? styles.dayToday : {}),
                  ...(inRange || preview ? styles.dayInRange : {}),
                  ...(sel ? styles.daySelected : {}),
                  ...(start ? styles.dayRangeStart : {}),
                  ...(end ? styles.dayRangeEnd : {}),
                  ...(focused && !sel ? styles.dayFocused : {}),
                  ...(disabled ? styles.dayDisabled : {}),
                }}
              >
                {date.day}
              </button>
            )
          })}
        </div>
      </div>

      <div style={styles.rangeDisplay}>
        <span style={styles.rangeLabel}>From:</span>
        <span style={styles.rangeValue}>{range.start?.toLocaleString(locale) ?? '—'}</span>
        <span style={styles.rangeLabel}>To:</span>
        <span style={styles.rangeValue}>{range.end?.toLocaleString(locale) ?? '—'}</span>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  calendar: {
    display: 'inline-block',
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
    gap: 1,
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
    borderRadius: 0,
    cursor: 'pointer',
    color: '#2d3748',
    fontFamily: 'inherit',
    fontSize: 13,
    transition: 'background 120ms',
  },
  dayOutside: { color: '#cbd5e0' },
  dayToday: { background: '#ebf8ff', color: '#2b6cb0', fontWeight: 700 },
  dayInRange: { background: '#bee3f8', color: '#2c5282' },
  daySelected: { background: '#4299e1', color: '#fff', fontWeight: 700 },
  dayRangeStart: { borderRadius: '8px 0 0 8px' },
  dayRangeEnd: { borderRadius: '0 8px 8px 0' },
  dayFocused: { outline: '2px solid #4299e1', outlineOffset: 1 },
  dayDisabled: { opacity: 0.35, cursor: 'not-allowed' },
  rangeDisplay: {
    display: 'flex',
    gap: 8,
    alignItems: 'center',
    marginTop: 12,
    padding: '8px 12px',
    background: '#f7fafc',
    borderRadius: 8,
    fontSize: 13,
  },
  rangeLabel: { color: '#718096', fontWeight: 600 },
  rangeValue: { color: '#2d3748', fontWeight: 500 },
}

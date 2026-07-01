import React from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { useDateTimePicker } from '../hooks/useDateTimePicker'

interface Props {
  value?: Temporal.PlainDateTime | null
  onChange?: (dt: Temporal.PlainDateTime) => void
  minuteStep?: number
}

const DAY_NAMES = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const pad = (n: number) => String(n).padStart(2, '0')
const HOURS = Array.from({ length: 24 }, (_, i) => i)
const makeMinutes = (step: number) =>
  Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step)

export function DateTimePickerExample({ value, onChange, minuteStep = 15 }: Props) {
  const {
    weeks,
    month,
    goToPrevMonth,
    goToNextMonth,
    setHour,
    setMinute,
    isSelected,
    isFocused,
    isToday,
    isOutsideMonth,
    selected,
    getGridProps,
    getDayProps,
  } = useDateTimePicker({ value, onChange, minuteStep })

  const monthLabel = month.toPlainDate({ day: 1 }).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <div style={styles.wrapper}>
      {/* Calendar */}
      <div style={styles.calendar}>
        <div style={styles.header}>
          <button style={styles.navBtn} onClick={goToPrevMonth}>‹</button>
          <span style={styles.monthLabel}>{monthLabel}</span>
          <button style={styles.navBtn} onClick={goToNextMonth}>›</button>
        </div>
        {/* getGridProps wires up keyboard navigation (arrows, Enter, Escape, Page Up/Down) */}
        <div {...getGridProps()} style={styles.grid}>
          {DAY_NAMES.map((d) => (
            <div key={d} role="columnheader" style={styles.dayName}>{d}</div>
          ))}
          {weeks.flat().map((date, i) => (
            <button
              key={i}
              {...getDayProps(date)}
              style={{
                ...styles.day,
                ...(isOutsideMonth(date) ? styles.dayOutside : {}),
                ...(isToday(date) && !isSelected(date) ? styles.dayToday : {}),
                ...(isSelected(date) ? styles.daySelected : {}),
                ...(isFocused(date) && !isSelected(date) ? styles.dayFocused : {}),
              }}
            >
              {date.day}
            </button>
          ))}
        </div>
      </div>

      {/* Time selectors */}
      <div style={styles.timePanel}>
        <div style={styles.timeLabel}>Time</div>
        <div style={styles.timeDisplay}>
          {selected
            ? `${pad(selected.hour)}:${pad(selected.minute)}`
            : '--:--'}
        </div>

        <div style={styles.scrollRow}>
          <div style={styles.scrollCol}>
            <div style={styles.scrollColLabel}>HH</div>
            <div style={styles.scrollList}>
              {HOURS.map((h) => (
                <button
                  key={h}
                  onClick={() => setHour(h)}
                  style={{
                    ...styles.scrollItem,
                    ...(selected?.hour === h ? styles.scrollItemActive : {}),
                  }}
                >
                  {pad(h)}
                </button>
              ))}
            </div>
          </div>
          <div style={styles.scrollColDivider}>:</div>
          <div style={styles.scrollCol}>
            <div style={styles.scrollColLabel}>MM</div>
            <div style={styles.scrollList}>
              {makeMinutes(minuteStep).map((m) => (
                <button
                  key={m}
                  onClick={() => setMinute(m)}
                  style={{
                    ...styles.scrollItem,
                    ...(selected?.minute === m ? styles.scrollItemActive : {}),
                  }}
                >
                  {pad(m)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'inline-flex',
    gap: 0,
    fontFamily: 'system-ui, sans-serif',
    fontSize: 14,
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    boxShadow: '0 4px 16px rgba(0,0,0,.08)',
    overflow: 'hidden',
  },
  calendar: {
    padding: 16,
    minWidth: 280,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  monthLabel: { fontWeight: 600, fontSize: 15, color: '#1a202c' },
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
  },
  dayOutside: { color: '#cbd5e0' },
  dayToday: { background: '#ebf8ff', color: '#2b6cb0', fontWeight: 700 },
  daySelected: { background: '#4299e1', color: '#fff', fontWeight: 700 },
  dayFocused: { outline: '2px solid #4299e1', outlineOffset: 1 },
  timePanel: {
    borderLeft: '1px solid #e2e8f0',
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    minWidth: 160,
  },
  timeLabel: { fontWeight: 600, color: '#718096', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em' },
  timeDisplay: {
    fontSize: 28,
    fontWeight: 700,
    color: '#1a202c',
    fontVariantNumeric: 'tabular-nums',
    letterSpacing: '0.05em',
  },
  scrollRow: { display: 'flex', alignItems: 'flex-start', gap: 4 },
  scrollCol: { display: 'flex', flexDirection: 'column', flex: 1 },
  scrollColLabel: { textAlign: 'center', fontSize: 11, color: '#a0aec0', marginBottom: 4 },
  scrollColDivider: { fontSize: 20, fontWeight: 700, color: '#cbd5e0', paddingTop: 22 },
  scrollList: {
    display: 'flex',
    flexDirection: 'column',
    maxHeight: 200,
    overflowY: 'auto',
    border: '1px solid #e2e8f0',
    borderRadius: 8,
    gap: 1,
  },
  scrollItem: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 13,
    padding: '5px 0',
    color: '#4a5568',
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'center',
  },
  scrollItemActive: {
    background: '#4299e1',
    color: '#fff',
    fontWeight: 700,
  },
}

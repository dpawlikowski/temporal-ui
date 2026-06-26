import React from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { useTimePicker } from '../hooks/useTimePicker'

interface Props {
  value?: Temporal.PlainTime | null
  onChange?: (time: Temporal.PlainTime) => void
  minuteStep?: number
  hourCycle?: 12 | 24
}

export function TimePickerExample({ value, onChange, minuteStep = 1, hourCycle = 24 }: Props) {
  const { selected, hours, minutes, setHour, setMinute, increment, decrement } =
    useTimePicker({ value, onChange, minuteStep, hourCycle })

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <div style={styles.wrapper}>
      <div style={styles.display}>
        {selected
          ? `${pad(selected.hour)}:${pad(selected.minute)}:${pad(selected.second)}`
          : '––:––:––'}
      </div>

      <div style={styles.columns}>
        {/* Hours */}
        <div style={styles.col}>
          <button style={styles.spinBtn} onClick={() => increment('hour')}>▲</button>
          <div style={styles.colLabel}>{selected ? pad(selected.hour) : '--'}</div>
          <button style={styles.spinBtn} onClick={() => decrement('hour')}>▼</button>
          <span style={styles.unit}>h</span>
        </div>

        <span style={styles.colon}>:</span>

        {/* Minutes */}
        <div style={styles.col}>
          <button style={styles.spinBtn} onClick={() => increment('minute', minuteStep)}>▲</button>
          <div style={styles.colLabel}>{selected ? pad(selected.minute) : '--'}</div>
          <button style={styles.spinBtn} onClick={() => decrement('minute', minuteStep)}>▼</button>
          <span style={styles.unit}>m</span>
        </div>

        <span style={styles.colon}>:</span>

        {/* Seconds */}
        <div style={styles.col}>
          <button style={styles.spinBtn} onClick={() => increment('second')}>▲</button>
          <div style={styles.colLabel}>{selected ? pad(selected.second) : '--'}</div>
          <button style={styles.spinBtn} onClick={() => decrement('second')}>▼</button>
          <span style={styles.unit}>s</span>
        </div>
      </div>

      {/* Quick select grid */}
      <div style={styles.quickSection}>
        <div style={styles.quickLabel}>Quick hour</div>
        <div style={styles.quickGrid}>
          {hours.map((h) => (
            <button
              key={h}
              style={{
                ...styles.quickBtn,
                ...(selected?.hour === h ? styles.quickBtnActive : {}),
              }}
              onClick={() => setHour(h)}
            >
              {pad(h)}
            </button>
          ))}
        </div>

        <div style={{ ...styles.quickLabel, marginTop: 8 }}>Quick minute</div>
        <div style={styles.quickGrid}>
          {minutes.map((m) => (
            <button
              key={m}
              style={{
                ...styles.quickBtn,
                ...(selected?.minute === m ? styles.quickBtnActive : {}),
              }}
              onClick={() => setMinute(m)}
            >
              {pad(m)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'inline-flex',
    flexDirection: 'column',
    gap: 16,
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    padding: 20,
    boxShadow: '0 4px 16px rgba(0,0,0,.08)',
    fontFamily: 'system-ui, sans-serif',
    minWidth: 240,
  },
  display: {
    textAlign: 'center',
    fontSize: 32,
    fontWeight: 700,
    letterSpacing: '0.05em',
    color: '#1a202c',
    fontVariantNumeric: 'tabular-nums',
  },
  columns: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  col: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    position: 'relative',
  },
  colLabel: {
    fontSize: 22,
    fontWeight: 700,
    color: '#2d3748',
    minWidth: 36,
    textAlign: 'center',
    fontVariantNumeric: 'tabular-nums',
  },
  spinBtn: {
    background: 'none',
    border: '1px solid #e2e8f0',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 11,
    color: '#4a5568',
    width: 32,
    height: 24,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unit: {
    fontSize: 11,
    color: '#a0aec0',
    marginTop: 2,
  },
  colon: {
    fontSize: 22,
    fontWeight: 700,
    color: '#cbd5e0',
    marginBottom: 4,
  },
  quickSection: {
    borderTop: '1px solid #e2e8f0',
    paddingTop: 12,
  },
  quickLabel: {
    fontSize: 11,
    color: '#718096',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: 6,
  },
  quickGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 4,
  },
  quickBtn: {
    background: '#f7fafc',
    border: '1px solid #e2e8f0',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 12,
    color: '#4a5568',
    padding: '3px 7px',
    fontFamily: 'inherit',
    fontVariantNumeric: 'tabular-nums',
  },
  quickBtnActive: {
    background: '#4299e1',
    color: '#fff',
    borderColor: '#4299e1',
    fontWeight: 700,
  },
}

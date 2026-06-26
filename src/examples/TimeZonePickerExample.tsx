import React, { useState } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { useTimeZonePicker } from '../hooks/useTimeZonePicker'
import { formatTimeZoneLabel } from '../utils/timezones'

interface Props {
  sourceDateTime?: Temporal.ZonedDateTime
}

export function TimeZonePickerExample({ sourceDateTime }: Props) {
  const [search, setSearch] = useState('')

  const { zones, selected, select, currentDateTime } = useTimeZonePicker({
    defaultValue: Temporal.Now.timeZoneId(),
    sourceDateTime,
    filter: search
      ? (tz) => tz.toLowerCase().includes(search.toLowerCase())
      : undefined,
  })

  return (
    <div style={styles.wrapper}>
      <div style={styles.currentBox}>
        <div style={styles.currentTz}>{selected ?? '—'}</div>
        {currentDateTime && (
          <div style={styles.currentTime}>
            {/* ZonedDateTime.toLocaleString uses the instance's own tz — no timeZone option allowed */}
          {currentDateTime.toLocaleString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              timeZoneName: 'short',
            } as Intl.DateTimeFormatOptions)}
          </div>
        )}
      </div>

      <input
        style={styles.search}
        type="search"
        placeholder="Filter timezones…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Filter timezones"
      />

      <ul style={styles.list} role="listbox" aria-label="Timezones">
        {zones.slice(0, 100).map((tz) => (
          <li
            key={tz}
            role="option"
            aria-selected={tz === selected}
            style={{
              ...styles.listItem,
              ...(tz === selected ? styles.listItemActive : {}),
            }}
            onClick={() => select(tz)}
          >
            <span style={styles.tzName}>{tz.replace(/_/g, ' ')}</span>
            <span style={styles.tzOffset}>{getOffset(tz)}</span>
          </li>
        ))}
        {zones.length > 100 && (
          <li style={styles.moreHint}>+{zones.length - 100} more — refine search</li>
        )}
      </ul>
    </div>
  )
}

function getOffset(tz: string): string {
  try {
    const now = Temporal.Now.instant()
    const zdt = now.toZonedDateTimeISO(tz)
    const offsetMin = zdt.offsetNanoseconds / 1e9 / 60
    const sign = offsetMin >= 0 ? '+' : '-'
    const abs = Math.abs(offsetMin)
    const h = Math.floor(abs / 60).toString().padStart(2, '0')
    const m = Math.floor(abs % 60).toString().padStart(2, '0')
    return `UTC${sign}${h}:${m}`
  } catch {
    return ''
  }
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: 'inline-flex',
    flexDirection: 'column',
    gap: 12,
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 12,
    padding: 16,
    boxShadow: '0 4px 16px rgba(0,0,0,.08)',
    fontFamily: 'system-ui, sans-serif',
    width: 320,
  },
  currentBox: {
    background: '#ebf8ff',
    borderRadius: 8,
    padding: '10px 14px',
  },
  currentTz: {
    fontWeight: 700,
    color: '#2b6cb0',
    fontSize: 15,
  },
  currentTime: {
    color: '#4a5568',
    fontSize: 13,
    marginTop: 2,
    fontVariantNumeric: 'tabular-nums',
  },
  search: {
    padding: '8px 12px',
    border: '1px solid #e2e8f0',
    borderRadius: 8,
    fontSize: 13,
    outline: 'none',
    fontFamily: 'inherit',
  },
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    maxHeight: 260,
    overflowY: 'auto',
    border: '1px solid #e2e8f0',
    borderRadius: 8,
  },
  listItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 12px',
    cursor: 'pointer',
    fontSize: 13,
    borderBottom: '1px solid #f7fafc',
    color: '#2d3748',
  },
  listItemActive: {
    background: '#4299e1',
    color: '#fff',
  },
  tzName: {
    flex: 1,
  },
  tzOffset: {
    fontSize: 11,
    color: 'inherit',
    opacity: 0.7,
    fontVariantNumeric: 'tabular-nums',
  },
  moreHint: {
    padding: '8px 12px',
    color: '#a0aec0',
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
}

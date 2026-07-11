import type React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { Temporal } from '@js-temporal/polyfill'
import { useCalendarKeyboard } from './useCalendarKeyboard'

const d = (s: string) => Temporal.PlainDate.from(s)

function makeKey(key: string, shift = false): React.KeyboardEvent {
  return { key, shiftKey: shift, preventDefault: vi.fn() } as unknown as React.KeyboardEvent
}

function setup(focused = d('2024-03-15'), overrides = {}) {
  const onFocusChange = vi.fn()
  const onSelect = vi.fn()
  const onEscape = vi.fn()
  const { result } = renderHook(() =>
    useCalendarKeyboard({ focused, onFocusChange, onSelect, onEscape, ...overrides }),
  )
  const fire = (key: string, shift = false) => {
    act(() => result.current.getGridProps().onKeyDown(makeKey(key, shift)))
  }
  return { result, onFocusChange, onSelect, onEscape, fire }
}

describe('useCalendarKeyboard', () => {
  it('ArrowRight moves focus +1 day', () => {
    const { fire, onFocusChange } = setup()
    fire('ArrowRight')
    expect(onFocusChange).toHaveBeenCalledWith(d('2024-03-16'))
  })

  it('ArrowLeft moves focus -1 day', () => {
    const { fire, onFocusChange } = setup()
    fire('ArrowLeft')
    expect(onFocusChange).toHaveBeenCalledWith(d('2024-03-14'))
  })

  it('ArrowDown moves focus +1 week', () => {
    const { fire, onFocusChange } = setup()
    fire('ArrowDown')
    expect(onFocusChange).toHaveBeenCalledWith(d('2024-03-22'))
  })

  it('ArrowUp moves focus -1 week', () => {
    const { fire, onFocusChange } = setup()
    fire('ArrowUp')
    expect(onFocusChange).toHaveBeenCalledWith(d('2024-03-08'))
  })

  it('PageDown moves focus +1 month', () => {
    const { fire, onFocusChange } = setup()
    fire('PageDown')
    expect(onFocusChange).toHaveBeenCalledWith(d('2024-04-15'))
  })

  it('PageUp moves focus -1 month', () => {
    const { fire, onFocusChange } = setup()
    fire('PageUp')
    expect(onFocusChange).toHaveBeenCalledWith(d('2024-02-15'))
  })

  it('Shift+PageDown moves focus +1 year', () => {
    const { fire, onFocusChange } = setup()
    fire('PageDown', true)
    expect(onFocusChange).toHaveBeenCalledWith(d('2025-03-15'))
  })

  it('Shift+PageUp moves focus -1 year', () => {
    const { fire, onFocusChange } = setup()
    fire('PageUp', true)
    expect(onFocusChange).toHaveBeenCalledWith(d('2023-03-15'))
  })

  it('Home moves to the first cell of the week (Sunday for the default en-US locale)', () => {
    // Default locale en-US starts weeks on Sunday, matching buildWeekGrid.
    // 2024-03-15 is Friday → Home lands on Sunday 2024-03-10, the row's first cell.
    const { fire, onFocusChange } = setup(d('2024-03-15'))
    fire('Home')
    expect(onFocusChange).toHaveBeenCalledWith(d('2024-03-10'))
  })

  it('End moves to the last cell of the week (Saturday for the default en-US locale)', () => {
    // 2024-03-15 is Friday → End lands on Saturday 2024-03-16, the row's last cell.
    const { fire, onFocusChange } = setup(d('2024-03-15'))
    fire('End')
    expect(onFocusChange).toHaveBeenCalledWith(d('2024-03-16'))
  })

  it('Home lands on Monday for a Monday-first locale', () => {
    // en-GB starts weeks on Monday. 2024-03-15 is Friday → Home → Monday 2024-03-11.
    const { fire, onFocusChange } = setup(d('2024-03-15'), { locale: 'en-GB' })
    fire('Home')
    expect(onFocusChange).toHaveBeenCalledWith(d('2024-03-11'))
  })

  it('Home honours a Sunday-first weekStartsOn', () => {
    // weekStartsOn=0 (Sunday). 2024-03-15 is Friday → week start is Sunday 2024-03-10.
    const { fire, onFocusChange } = setup(d('2024-03-15'), { weekStartsOn: 0 })
    fire('Home')
    expect(onFocusChange).toHaveBeenCalledWith(d('2024-03-10'))
  })

  it('End honours a Sunday-first weekStartsOn', () => {
    // weekStartsOn=0 (Sunday). 2024-03-15 is Friday → week end is Saturday 2024-03-16.
    const { fire, onFocusChange } = setup(d('2024-03-15'), { weekStartsOn: 0 })
    fire('End')
    expect(onFocusChange).toHaveBeenCalledWith(d('2024-03-16'))
  })

  it('Enter selects focused date', () => {
    const { fire, onSelect } = setup()
    fire('Enter')
    expect(onSelect).toHaveBeenCalledWith(d('2024-03-15'))
  })

  it('Space selects focused date', () => {
    const { fire, onSelect } = setup()
    fire(' ')
    expect(onSelect).toHaveBeenCalledWith(d('2024-03-15'))
  })

  it('Escape calls onEscape', () => {
    const { fire, onEscape } = setup()
    fire('Escape')
    expect(onEscape).toHaveBeenCalled()
  })

  it('Enter does not select disabled date', () => {
    const focused = d('2024-03-15')
    const { fire, onSelect } = setup(focused, {
      disabled: [focused],
    })
    fire('Enter')
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('ArrowRight still focuses disabled dates (only selection is blocked)', () => {
    const focused = d('2024-03-15')
    const { fire, onFocusChange } = setup(focused, {
      disabled: [d('2024-03-16')],
    })
    fire('ArrowRight')
    expect(onFocusChange).toHaveBeenCalledWith(d('2024-03-16'))
  })

  it('ArrowRight clamps focus at max', () => {
    const focused = d('2024-03-15')
    const { fire, onFocusChange } = setup(focused, { max: d('2024-03-15') })
    fire('ArrowRight')
    expect(onFocusChange).not.toHaveBeenCalled()
  })

  it('ArrowLeft clamps focus at min', () => {
    const focused = d('2024-03-15')
    const { fire, onFocusChange } = setup(focused, { min: d('2024-03-15') })
    fire('ArrowLeft')
    expect(onFocusChange).not.toHaveBeenCalled()
  })

  it('getDayProps gives tabIndex=0 only to focused date', () => {
    const { result } = setup(d('2024-03-15'))
    expect(result.current.getDayProps(d('2024-03-15')).tabIndex).toBe(0)
    expect(result.current.getDayProps(d('2024-03-16')).tabIndex).toBe(-1)
  })

  it('getDayProps aria-disabled reflects disabled dates', () => {
    const focused = d('2024-03-15')
    const disabled = [d('2024-03-20')]
    const { result } = setup(focused, { disabled })
    expect(result.current.getDayProps(d('2024-03-20'))['aria-disabled']).toBe(true)
    expect(result.current.getDayProps(d('2024-03-15'))['aria-disabled']).toBe(false)
  })

  it('getGridProps has role=grid', () => {
    const { result } = setup()
    expect(result.current.getGridProps().role).toBe('grid')
  })

  it('getGridProps aria-label defaults to en-US month/year formatting', () => {
    const { result } = setup(d('2024-03-15'))
    expect(result.current.getGridProps()['aria-label']).toBe('Calendar, March 2024')
  })

  it('getGridProps aria-label respects the locale option', () => {
    const { result } = setup(d('2024-03-15'), { locale: 'pl-PL' })
    expect(result.current.getGridProps()['aria-label']).toBe('Calendar, marzec 2024')
  })

  it('announcement is a full-date label for the focused date', () => {
    const { result } = setup(d('2024-03-15'))
    expect(result.current.announcement).toBe('Friday, March 15, 2024')
  })

  it('getLiveRegionProps has aria-live=polite', () => {
    const { result } = setup()
    expect(result.current.getLiveRegionProps()['aria-live']).toBe('polite')
    expect(result.current.getLiveRegionProps().role).toBe('status')
  })
})

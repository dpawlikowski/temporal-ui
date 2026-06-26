import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { DatePickerExample } from './DatePickerExample'

const meta: Meta<typeof DatePickerExample> = {
  title: 'Pickers/DatePicker',
  component: DatePickerExample,
  parameters: {
    docs: {
      description: {
        component:
          'Headless `useDatePicker` hook rendered as a calendar grid. Built entirely on `Temporal.PlainDate` — zero `Date` usage.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof DatePickerExample>

export const Uncontrolled: Story = {
  render: () => <DatePickerExample />,
}

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState<Temporal.PlainDate | null>(
      Temporal.PlainDate.from('2024-03-15'),
    )
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'start' }}>
        <DatePickerExample value={value} onChange={setValue} />
        <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#4a5568' }}>
          Selected: {value?.toString() ?? 'null'}
        </div>
      </div>
    )
  },
}

export const WithMinMax: Story = {
  render: () => {
    const today = Temporal.Now.plainDateISO()
    return (
      <DatePickerExample
        min={today}
        max={today.add({ days: 14 })}
      />
    )
  },
  parameters: {
    docs: {
      description: { story: 'Dates outside [today, today+14] are disabled.' },
    },
  },
}

export const WithDisabledDates: Story = {
  render: () => {
    const today = Temporal.Now.plainDateISO()
    const disabled = [
      today.add({ days: 2 }),
      today.add({ days: 5 }),
      today.add({ days: 8 }),
    ]
    return <DatePickerExample disabled={disabled} />
  },
}

export const DisabledByPredicate: Story = {
  render: () => (
    <DatePickerExample
      disabled={(date) => date.dayOfWeek >= 6}
    />
  ),
  parameters: {
    docs: {
      description: { story: 'Weekends disabled via predicate function.' },
    },
  },
}

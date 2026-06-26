import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { DateTimePickerExample } from './DateTimePickerExample'

const meta: Meta<typeof DateTimePickerExample> = {
  title: 'Pickers/DateTimePicker',
  component: DateTimePickerExample,
  parameters: {
    docs: {
      description: {
        component:
          'Combined `useDateTimePicker` hook — calendar grid + time scroll columns in a single `Temporal.PlainDateTime` value.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof DateTimePickerExample>

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState<Temporal.PlainDateTime | null>(null)
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'start' }}>
        <DateTimePickerExample value={value} onChange={setValue} />
        <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#4a5568' }}>
          Selected: {value?.toString() ?? 'null'}
        </div>
      </div>
    )
  },
}

export const Step30Minutes: Story = {
  render: () => {
    const [value, setValue] = useState<Temporal.PlainDateTime | null>(null)
    return <DateTimePickerExample value={value} onChange={setValue} minuteStep={30} />
  },
  parameters: {
    docs: { description: { story: 'Minute column snaps to 0 / 30.' } },
  },
}

export const WithPreset: Story = {
  render: () => (
    <DateTimePickerExample
      value={Temporal.PlainDateTime.from('2024-07-04T09:00:00')}
    />
  ),
}

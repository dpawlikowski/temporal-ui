import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Temporal } from '@js-temporal/polyfill'
import { TimePickerExample } from './TimePickerExample'

const meta: Meta<typeof TimePickerExample> = {
  title: 'Pickers/TimePicker',
  component: TimePickerExample,
  parameters: {
    docs: {
      description: {
        component: 'Headless `useTimePicker` hook on `Temporal.PlainTime`. Spin buttons + quick-select grid.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof TimePickerExample>

export const Default: Story = {
  render: () => {
    const [time, setTime] = useState<Temporal.PlainTime | null>(null)
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'start' }}>
        <TimePickerExample value={time} onChange={setTime} />
        <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#4a5568' }}>
          Selected: {time?.toString() ?? 'null'}
        </div>
      </div>
    )
  },
}

export const Step15Minutes: Story = {
  render: () => <TimePickerExample minuteStep={15} />,
  parameters: {
    docs: { description: { story: 'Minute step of 15 — quick-select shows 00, 15, 30, 45.' } },
  },
}

export const HourCycle12: Story = {
  render: () => <TimePickerExample hourCycle={12} />,
  parameters: {
    docs: { description: { story: '12-hour cycle — hours 1–12.' } },
  },
}

export const Preset: Story = {
  render: () => (
    <TimePickerExample
      value={Temporal.PlainTime.from({ hour: 9, minute: 30 })}
    />
  ),
}

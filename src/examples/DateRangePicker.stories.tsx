import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { DateRangePickerExample } from './DateRangePickerExample'
import type { DateRange } from '../types'

const meta: Meta<typeof DateRangePickerExample> = {
  title: 'Pickers/DateRangePicker',
  component: DateRangePickerExample,
  parameters: {
    docs: {
      description: {
        component:
          'Headless `useDateRangePicker` hook. First click sets start, second click sets end. Third click resets.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof DateRangePickerExample>

export const Uncontrolled: Story = {
  render: () => <DateRangePickerExample />,
}

export const Controlled: Story = {
  render: () => {
    const [range, setRange] = useState<DateRange>({ start: null, end: null })
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'start' }}>
        <DateRangePickerExample value={range} onChange={setRange} />
        <pre style={{ fontFamily: 'monospace', fontSize: 12, color: '#4a5568', margin: 0 }}>
          {JSON.stringify({ start: range.start?.toString(), end: range.end?.toString() }, null, 2)}
        </pre>
      </div>
    )
  },
}

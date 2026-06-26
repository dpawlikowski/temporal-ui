import type { Meta, StoryObj } from '@storybook/react-vite'
import { Temporal } from '@js-temporal/polyfill'
import { TimeZonePickerExample } from './TimeZonePickerExample'

const meta: Meta<typeof TimeZonePickerExample> = {
  title: 'Pickers/TimeZonePicker',
  component: TimeZonePickerExample,
  parameters: {
    docs: {
      description: {
        component:
          '`useTimeZonePicker` hook with searchable IANA zone list. Uses `Temporal.ZonedDateTime` for live conversion.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof TimeZonePickerExample>

export const Default: Story = {
  render: () => <TimeZonePickerExample />,
}

export const WithSourceDateTime: Story = {
  render: () => {
    const source = Temporal.Now.zonedDateTimeISO('UTC')
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'start' }}>
        <div style={{ fontFamily: 'monospace', fontSize: 12, color: '#718096' }}>
          {/* ZonedDateTime.toLocaleString uses its own tz — no timeZone option allowed */}
          Source (UTC): {source.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })}
        </div>
        <TimeZonePickerExample sourceDateTime={source} />
      </div>
    )
  },
  parameters: {
    docs: {
      description: {
        story: 'Selecting a zone converts the source UTC `ZonedDateTime` to that zone in real time.',
      },
    },
  },
}

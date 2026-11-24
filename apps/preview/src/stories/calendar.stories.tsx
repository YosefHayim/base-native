import type { Meta, StoryObj } from '@storybook/react-native'

import { CalendarPreview } from '@/pages/calendar-preview'

const meta = {
  title: 'Calendar',
  component: CalendarPreview,
} satisfies Meta<typeof CalendarPreview>

export default meta

type Story = StoryObj<typeof meta>

export const Composed: Story = {}

import type { Meta, StoryObj } from '@storybook/react-native'

import { MessagePreview } from '@/pages/message-preview'

const meta = {
  title: 'Message',
  component: MessagePreview,
} satisfies Meta<typeof MessagePreview>

export default meta

type Story = StoryObj<typeof meta>

export const Group: Story = {}

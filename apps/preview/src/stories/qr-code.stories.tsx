import type { Meta, StoryObj } from '@storybook/react-native'

import { QrCodePreview } from '@/pages/qr-code-preview'

const meta = {
  title: 'QR code',
  component: QrCodePreview,
} satisfies Meta<typeof QrCodePreview>

export default meta

type Story = StoryObj<typeof meta>

export const Hello: Story = {}

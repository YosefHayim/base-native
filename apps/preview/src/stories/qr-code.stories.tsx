import type { Meta, StoryObj } from '@storybook/react-native'

import { QrCodeExamples } from '@/pages/qr-code-examples'

const meta = {
  title: 'QR code',
  component: QrCodeExamples,
} satisfies Meta<typeof QrCodeExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Hello: Story = {}

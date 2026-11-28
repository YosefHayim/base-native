import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/qr-code.json'
import { QrCodePreview } from '@/pages/qr-code-preview'

const meta = {
  title: 'QR code',
  component: QrCodePreview,
} satisfies Meta<typeof QrCodePreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheCodes({ canvas }: PlayStep) {
  await expect(canvas.getByText(copy.sizesTitle)).toBeVisible()
  await expect(canvas.getByText(copy.smallName)).toBeVisible()
  await expect(canvas.getByText(copy.wordName)).toBeVisible()
}

export const Hello: Story = {
  play: showTheCodes,
}

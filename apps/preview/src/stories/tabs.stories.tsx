import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/tabs.json'
import { TabsSample } from '@/pages/tabs-preview'

const meta = {
  title: 'Tabs',
  component: TabsSample,
  args: {
    caption: copy.defaultLook,
    variant: 'default',
  },
} satisfies Meta<typeof TabsSample>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showThePasswordPanel({ canvas, userEvent }: PlayStep) {
  const passwordTab = canvas.getByRole('tab', { name: copy.password })

  await userEvent.click(passwordTab)

  await expect(canvas.getByText(copy.passwordPanel)).toBeVisible()
}

export const Default: Story = {
  play: showThePasswordPanel,
}

export const Line: Story = {
  args: {
    caption: copy.lineLook,
    variant: 'line',
  },
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/navigation-menu.json'
import { NavigationMenuSample } from '@/pages/navigation-menu-preview'

const meta = {
  title: 'Navigation menu',
  component: NavigationMenuSample,
  args: {
    caption: copy.sharedPanel,
    isSharedPanel: true,
  },
} satisfies Meta<typeof NavigationMenuSample>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openTheGettingStartedPanel({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: copy.gettingStarted })

  await expect(
    canvas.queryByRole('link', { name: copy.introduction }),
  ).toBeNull()

  await userEvent.click(trigger)

  await expect(
    canvas.getByRole('link', { name: copy.introduction }),
  ).toBeVisible()
}

export const SharedPanel: Story = {}

export const OnTheTrigger: Story = {
  args: {
    caption: copy.onTheTrigger,
    isSharedPanel: false,
  },
  play: openTheGettingStartedPanel,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import waitingListWords from '@/copy/waiting-list.json'
import { PricingScreen } from '@/pages/site/pricing-screen'
import { WaitingListScreen } from '@/pages/site/waiting-list-screen'

const meta = {
  title: 'Pricing page',
  component: PricingScreen,
} satisfies Meta<typeof PricingScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressedNameIsTheShownPart({ canvas, userEvent }: PlayStep) {
  const billing = await canvas.findByRole('button', {
    name: 'Billing and usage',
  })

  await userEvent.click(billing)

  await expect(billing).toHaveAttribute('aria-pressed', 'true')
}

async function asksBeforeItChangesTheList({ canvas }: PlayStep) {
  await expect(
    await canvas.findByRole('button', { name: waitingListWords.join }),
  ).toBeVisible()
}

export const PressedNameIsShown: Story = {
  play: pressedNameIsTheShownPart,
}

export const WaitingListAsksFirst: Story = {
  render: function showWaitingList() {
    return <WaitingListScreen />
  },
  play: asksBeforeItChangesTheList,
}

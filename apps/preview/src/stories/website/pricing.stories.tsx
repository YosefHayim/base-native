import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, within } from 'storybook/test'

import words from '@/copy/pricing.json'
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

async function chosenColorShowsTheKeyboard({ canvas, userEvent }: PlayStep) {
  const nameField = await canvas.findByRole('textbox', {
    name: words.nameLabel,
  })
  const colors = within(
    canvas.getByRole('radiogroup', { name: words.colorsLabel }),
  )
  const chosenColor = colors.getByRole('radio', { checked: true })

  await userEvent.click(nameField)
  await userEvent.tab()

  await expect(chosenColor).toHaveFocus()
  expect(getComputedStyle(chosenColor).outlineStyle).toBe('solid')
}

async function asksBeforeItChangesTheList({ canvas }: PlayStep) {
  await expect(
    await canvas.findByRole('button', { name: waitingListWords.join }),
  ).toBeVisible()
}

export const ChosenColorShowsTheKeyboard: Story = {
  play: chosenColorShowsTheKeyboard,
}

export const WaitingListAsksFirst: Story = {
  render: function showWaitingList() {
    return <WaitingListScreen />
  },
  play: asksBeforeItChangesTheList,
}

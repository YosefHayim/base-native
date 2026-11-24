import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import { CalendarPreview } from '@/pages/calendar-preview'

const meta = {
  title: 'Calendar',
  component: CalendarPreview,
} satisfies Meta<typeof CalendarPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function isDayButton(button: HTMLElement) {
  const label = button.getAttribute('aria-label') ?? ''
  const isPreviousMonth = label == 'Previous month'

  if (isPreviousMonth) {
    return false
  }

  const isNextMonth = label == 'Next month'

  if (isNextMonth) {
    return false
  }

  return true
}

async function pickADay({ canvas, userEvent }: PlayStep) {
  const buttons = canvas.getAllByRole('button')
  const days = buttons.filter(isDayButton)
  const day = days[0]
  const isDayMissing = day == null

  if (isDayMissing) {
    throw new Error('calendar day missing')
  }

  const plateBefore = window.getComputedStyle(day).backgroundColor

  await userEvent.click(day)

  const plateAfter = window.getComputedStyle(day).backgroundColor
  const didChoose = plateBefore != plateAfter

  await expect(didChoose).toBe(true)
}

export const Composed: Story = {
  play: pickADay,
}

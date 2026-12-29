import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/flip-card.json'
import { FlipCardExamples } from '@/examples/motion/flip-card-examples'
import { FlipCardShowcase } from '@/examples/motion/flip-card-showcase'

const meta = {
  title: 'Flip card',
  component: FlipCardShowcase,
} satisfies Meta<typeof FlipCardShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function learnAllWords({ canvas, userEvent }: PlayStep) {
  for (const shownWord of copy.showcaseWords) {
    await expect(canvas.getByText(shownWord.word)).toBeVisible()

    await userEvent.click(
      canvas.getByRole('button', { name: copy.showMeaning }),
    )
    await userEvent.click(
      canvas.getByRole('button', { name: copy.showcaseKnown }),
    )
  }

  await expect(canvas.getByText('4 of 4')).toBeVisible()
}

async function turnBack({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.showMeaning }))
  await userEvent.click(canvas.getByRole('button', { name: copy.showWord }))

  await expect(
    canvas.getByRole('button', { name: copy.showMeaning }),
  ).toBeVisible()
}

async function pressButtonsOnBothSides({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByRole('button', { name: copy.appHide })).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: copy.appShow }))
  await expect(canvas.queryByRole('button', { name: copy.appShow })).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: copy.appHide }))
  await expect(
    canvas.getByRole('button', { name: copy.appShow }),
  ).toBeInTheDocument()
}

async function findButtonUnderTheFinger({ canvas }: PlayStep) {
  const details = canvas.getByRole('button', { name: copy.appShow })

  details.scrollIntoView({ block: 'center' })

  const place = details.getBoundingClientRect()
  const middleX = place.left + place.width / 2
  const middleY = place.top + place.height / 2
  const touchedElement = document.elementFromPoint(middleX, middleY)

  await expect(details.contains(touchedElement)).toBe(true)
}

function showPreview() {
  return <FlipCardExamples />
}

export const LearningWords: Story = {
  play: learnAllWords,
}

export const TurnedBack: Story = {
  play: turnBack,
}

export const HiddenSideLetsPressesThrough: Story = {
  render: showPreview,
  play: findButtonUnderTheFinger,
}

export const HiddenSideOutOfReach: Story = {
  render: showPreview,
  play: pressButtonsOnBothSides,
}

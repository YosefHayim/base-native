import type { Meta, StoryObj } from '@storybook/react-native'
import { View } from 'react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import { FlashcardsShowcase } from '@/pages/flashcards-showcase'

const meta = {
  title: 'Flashcards',
  component: FlashcardsShowcase,
} satisfies Meta<typeof FlashcardsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function press({ canvas, userEvent }: PlayStep, name: string) {
  await userEvent.click(canvas.getByRole('button', { name }))
}

function findCard({ canvas }: PlayStep, words: string) {
  return canvas.findByRole('button', { name: `Flashcards. ${words}` })
}

async function learnTheWholeDeck(step: PlayStep) {
  const { canvas } = step

  await press(step, 'Show answer')
  await findCard(step, 'the bill. A conta, por favor. Show the question.')
  await press(step, 'Again')

  // The missed one comes after three others, and the fifth card after that.
  for (const words of ['o troco', 'o dinheiro', 'o recibo', 'a conta']) {
    await findCard(step, `${words}. Show answer.`)
    await press(step, 'Show answer')
    await press(step, 'Knew it')
  }

  await expect(canvas.getByText('4 of 5 known')).toBeVisible()
  await press(step, 'Show answer')
  await press(step, 'Knew it')

  await expect(await canvas.findByText('You know all 5 cards')).toBeVisible()
  await expect(canvas.getByText('4 at the first try')).toBeVisible()

  await press(step, 'Practice it again')
  await expect(await canvas.findByText('0 of 1 known')).toBeVisible()
}

async function learnWithTheKeyboard(step: PlayStep) {
  const { canvas, userEvent } = step
  const card = await findCard(step, 'a conta. Show answer.')

  card.focus()
  await userEvent.keyboard(' ')
  await findCard(step, 'the bill. A conta, por favor. Show the question.')

  await userEvent.keyboard('{ArrowRight}')
  await expect(await canvas.findByText('1 of 5 known')).toBeVisible()
  await expect(card).toHaveFocus()

  await userEvent.keyboard('{Backspace}')
  await expect(await canvas.findByText('0 of 5 known')).toBeVisible()
  await findCard(step, 'a conta. Show answer.')
}

function waitTwoFrames() {
  return new Promise(function afterTwoFrames(resolve) {
    requestAnimationFrame(function afterOneFrame() {
      requestAnimationFrame(resolve)
    })
  })
}

async function dragTopCard({ canvas }: PlayStep, distance: number) {
  await waitTwoFrames()

  const words = canvas.getAllByText('a conta')[0]

  if (words == null) {
    throw new Error('no card')
  }

  const place = words.getBoundingClientRect()
  const start = { clientX: place.left + 4, clientY: place.top + 4 }
  const end = { ...start, clientX: start.clientX + distance }

  await fireEvent.mouseDown(words, { button: 0, ...start })
  await waitTwoFrames()
  await fireEvent.mouseMove(words, { buttons: 1, ...end })
  await waitTwoFrames()
  await fireEvent.mouseUp(words, end)
}

async function throwOnlyWhenFar(step: PlayStep) {
  await dragTopCard(step, 20)
  await findCard(step, 'a conta. Show answer.')
  await expect(step.canvas.getByText('0 of 5 known')).toBeVisible()

  await new Promise(function afterSpringBack(resolve) {
    setTimeout(resolve, 400)
  })
  await dragTopCard(step, 240)

  await waitFor(async function expectOneKnown() {
    await expect(step.canvas.getByText('1 of 5 known')).toBeVisible()
  })
}

async function throwToTheLeftSide(step: PlayStep) {
  const { canvas, userEvent } = step
  const card = await findCard(step, 'a conta. Show answer.')

  card.focus()
  await userEvent.keyboard('{ArrowLeft}')
  await expect(await canvas.findByText('1 of 5 known')).toBeVisible()
}

function drawRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <View dir="rtl">
        <FlashcardsShowcase />
      </View>
    </DirectionProvider>
  )
}

export const KnownIsLeftInRightToLeft: Story = {
  play: throwToTheLeftSide,
  render: drawRightToLeft,
}

export const LearningTheWholeDeck: Story = {
  play: learnTheWholeDeck,
}

export const LearningWithTheKeyboard: Story = {
  play: learnWithTheKeyboard,
}

export const ThrowingACard: Story = {
  play: throwOnlyWhenFar,
}

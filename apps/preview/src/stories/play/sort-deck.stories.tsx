import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'

import copy from '@/copy/sort-deck.json'
import { SortDeckShowcase } from '@/examples/play/sort-deck-showcase'
import { waitForFirstLayout, waitForTwoFrames } from '@/stories/steps/wait'

const meta = {
  title: 'Sort deck',
  component: SortDeckShowcase,
} satisfies Meta<typeof SortDeckShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const { left, up, right } = copy.showcaseSides

async function decideEveryExpense({ canvas, userEvent }: PlayStep) {
  for (const word of [right, right, up, left, left, right]) {
    await userEvent.click(canvas.getByRole('button', { name: word }))
  }

  await expect(canvas.getByText(copy.showcaseDone)).toBeVisible()
  await expect(canvas.getByText('€723.00 approved')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseRestart }),
  )
  await expect(canvas.getByText('6 left')).toBeVisible()
}

async function throwAndUndo({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('group').focus()

  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByText('€218.40 approved')).toBeVisible()

  await userEvent.keyboard('{Backspace}')
  await expect(canvas.getByText('€0.00 approved')).toBeVisible()
  await expect(canvas.getByText('6 left')).toBeVisible()
}

function findTopCard({ canvas }: PlayStep) {
  const card = canvas.getAllByText(right.slice(0), { exact: true })[0]

  if (card == null) {
    throw new Error('no card')
  }

  return card
}

async function dragCard(card: HTMLElement, distance: number) {
  const place = card.getBoundingClientRect()
  const startX = place.left + 4
  const startY = place.top + 4
  const endX = startX + distance

  await fireEvent.mouseDown(card, {
    button: 0,
    clientX: startX,
    clientY: startY,
  })
  await waitForTwoFrames()
  await fireEvent.mouseMove(card, {
    buttons: 1,
    clientX: endX,
    clientY: startY,
  })
  await waitForTwoFrames()
  await fireEvent.mouseUp(card, { clientX: endX, clientY: startY })
}

async function dragFarAndShort(step: PlayStep) {
  await waitForFirstLayout()

  const card = findTopCard(step)
  const restingLeft = card.getBoundingClientRect().left

  await dragCard(card, 20)
  await waitFor(async function isBackInItsPlace() {
    await expect(card.getBoundingClientRect().left).toBeCloseTo(restingLeft, 0)
  })
  await expect(step.canvas.getByText('6 left')).toBeVisible()

  await dragCard(card, 220)

  await waitFor(async function expectOneDecided() {
    await expect(step.canvas.getByText('5 left')).toBeVisible()
  })
}

export const ApprovingATrip: Story = {
  play: decideEveryExpense,
}

export const ArrowsThrowAndBackspaceUndoes: Story = {
  play: throwAndUndo,
}

export const DraggingDecidesOnlyWhenFar: Story = {
  play: dragFarAndShort,
}

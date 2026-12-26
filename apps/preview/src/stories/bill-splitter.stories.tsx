import type { Meta, StoryObj } from '@storybook/react-native'
import { BillSplitter } from 'base-native/bill-splitter'
import { DirectionProvider } from 'base-native/direction'
import { expect } from 'storybook/test'

import copy from '@/copy/bill-splitter.json'
import { BillSplitterShowcase } from '@/pages/bill-splitter-showcase'

const meta = {
  title: 'Bill splitter',
  component: BillSplitterShowcase,
} satisfies Meta<typeof BillSplitterShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const youAndInes = { name: 'Move money between: You, Inês' }
const inesAndTomas = { name: 'Move money between: Inês, Tomás' }
const noaAndBen = { name: 'Move money between: Noa, Ben' }

// The browser tells a control its width one frame after it is drawn.
function waitForWidth() {
  return new Promise(function waitTwoFrames(finish) {
    requestAnimationFrame(function waitForNextFrame() {
      requestAnimationFrame(finish)
    })
  })
}

async function dragRight(border: HTMLElement, { userEvent }: PlayStep) {
  await waitForWidth()

  const place = border.getBoundingClientRect()
  const middleX = place.left + place.width / 2
  const middleY = place.top + place.height / 2

  function readSpot(movedX: number) {
    const across = middleX + movedX

    return { clientX: across, pageX: across, clientY: middleY, pageY: middleY }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: border, coords: readSpot(0) },
    { target: border, coords: readSpot(10) },
    { target: border, coords: readSpot(1000) },
    { keys: '[/MouseLeft]', target: border, coords: readSpot(1000) },
  ])
}

async function givesAllToOneNeighbour(step: PlayStep) {
  const { canvas } = step
  const border = canvas.getByRole('slider', inesAndTomas)

  await dragRight(border, step)

  await expect(border).toHaveAttribute(
    'aria-valuetext',
    'Inês 93.00, Tomás 0.00',
  )
  await expect(canvas.getByRole('img', { name: 'You 52.40' })).toBeVisible()
  await expect(canvas.getByRole('img', { name: 'Jonas 41.00' })).toBeVisible()
}

// A browser sends a finger's moves to the element it first touched. If the grip
// were drawn anew when it is taken, the drag would end at once.
async function keepsTheGripUnderTheFinger(step: PlayStep) {
  const border = step.canvas.getByRole('slider', inesAndTomas)
  const grip = border.firstElementChild

  await dragRight(border, step)

  await expect(border.firstElementChild).toBe(grip)
}

async function splitsEvenlyAndAsks({ canvas, userEvent }: PlayStep) {
  const evenButton = canvas.getByRole('button', { name: 'Even' })

  await userEvent.click(evenButton)

  for (const diner of copy.showcaseDiners) {
    const evenShare = { name: `${diner.name} 46.60` }

    await expect(canvas.getByRole('img', evenShare)).toBeVisible()
  }

  await expect(evenButton).toHaveAttribute('aria-disabled', 'true')

  await userEvent.click(
    canvas.getByRole('button', { name: `${copy.showcaseAsk} 139.80` }),
  )
  await expect(canvas.getByText(copy.showcaseAsked)).toBeVisible()
}

async function movesWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const border = canvas.getByRole('slider', youAndInes)

  border.focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(border).toHaveAttribute(
    'aria-valuetext',
    'You 53.00, Inês 44.20',
  )

  await userEvent.keyboard('{Home}')
  await expect(border).toHaveAttribute('aria-valuetext', 'You 0.00, Inês 97.20')
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <BillSplitter people={copy.samplePeople} total={copy.sampleTotal} />
    </DirectionProvider>
  )
}

async function dragsRightToLeft(step: PlayStep) {
  const border = step.canvas.getByRole('slider', noaAndBen)

  await dragRight(border, step)

  await expect(border).toHaveAttribute('aria-valuetext', 'Noa 0.00, Ben 60.00')
}

function showFixed() {
  return (
    <BillSplitter
      disabled
      people={copy.samplePeople}
      total={copy.sampleTotal}
    />
  )
}

async function staysFixed(step: PlayStep) {
  const border = step.canvas.getByRole('slider', noaAndBen)

  await dragRight(border, step)

  await expect(border).toHaveAttribute('aria-valuetext', 'Noa 30.00, Ben 30.00')
}

export const Dragged: Story = {
  play: givesAllToOneNeighbour,
}

export const TakenByFinger: Story = {
  play: keepsTheGripUnderTheFinger,
}

export const EvenThenAsked: Story = {
  play: splitsEvenlyAndAsks,
}

export const Keyboard: Story = {
  play: movesWithTheKeyboard,
}

export const RightToLeft: Story = {
  render: showRightToLeft,
  play: dragsRightToLeft,
}

export const Disabled: Story = {
  render: showFixed,
  play: staysFixed,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/weighing-scale.json'
import { WeighingScaleExamples } from '@/examples/play/weighing-scale-examples'
import { WeighingScaleShowcase } from '@/examples/play/weighing-scale-showcase'

const meta = {
  title: 'Weighing scale',
  component: WeighingScaleShowcase,
} satisfies Meta<typeof WeighingScaleShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function nameReason(reason: string, amount: number, side: string) {
  const { stay, go } = copy.showcase
  let otherSide = go

  if (side == go) {
    otherSide = stay
  }

  return `${reason}, weighs ${amount}, on ${side}. Move to ${otherSide}`
}

async function pressAReason({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('Stay here weighs 1 more')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', {
      name: nameReason('Low rent', 2, 'Stay here'),
    }),
  )

  await expect(canvas.getByText('Go weighs 3 more')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: nameReason('Low rent', 2, 'Go') }),
  ).toBeVisible()
}

async function dragAReason({ canvas, userEvent }: PlayStep) {
  const reason = canvas.getByRole('button', {
    name: nameReason('The better job', 4, 'Go'),
  })
  const frame = reason.getBoundingClientRect()

  function readSpot(movedLeft: number) {
    const across = frame.left + 20 - movedLeft
    const down = frame.top + 20

    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: reason, coords: readSpot(0) },
    { target: reason, coords: readSpot(20) },
    { target: reason, coords: readSpot(frame.width) },
    // A held reason lets the mouse through to its place on the scale.
    {
      keys: '[/MouseLeft]',
      target: reason.parentElement ?? reason,
      coords: readSpot(frame.width),
    },
  ])

  await expect(canvas.getByText('Stay here weighs 9 more')).toBeVisible()
}

async function moveWithArrows({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await expect(
    canvas.getByRole('button', {
      name: nameReason('Friends are here', 3, 'Stay here'),
    }),
  ).toHaveFocus()

  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByText('Go weighs 5 more')).toBeVisible()

  // It is already there.
  await userEvent.keyboard('{ArrowRight}')
  await expect(canvas.getByText('Go weighs 5 more')).toBeVisible()
}

async function moveWithArrowsFromTheRight({ canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await userEvent.keyboard('{ArrowLeft}')
  await expect(canvas.getByText('Go weighs 5 more')).toBeVisible()
}

async function fillAndEmpty({ canvas, userEvent }: PlayStep) {
  const { add, clear } = copy.showcase

  await userEvent.click(canvas.getByRole('button', { name: add }))
  await userEvent.click(canvas.getByRole('button', { name: add }))
  await expect(canvas.getByText('Both sides weigh the same')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: clear }))
  await expect(canvas.getByText('Nothing on the scale')).toBeVisible()
}

async function lookOnly({ canvas }: PlayStep) {
  const battery = canvas.getByRole('button', {
    name: 'Battery, weighs 3, on New one. Move to Keep it',
  })

  await waitFor(function checkDisabled() {
    expect(battery).toHaveAttribute('aria-disabled', 'true')
  })
}

function showExamples() {
  return <WeighingScaleExamples />
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <WeighingScaleShowcase />
    </DirectionProvider>
  )
}

export const PressedAcross: Story = { play: pressAReason }

export const DraggedAcross: Story = { play: dragAReason }

export const WithTheKeyboard: Story = { play: moveWithArrows }

export const FilledAndEmptied: Story = { play: fillAndEmpty }

export const RightToLeft: Story = {
  render: showRightToLeft,
  play: moveWithArrowsFromTheRight,
}

export const Examples: Story = { render: showExamples, play: lookOnly }

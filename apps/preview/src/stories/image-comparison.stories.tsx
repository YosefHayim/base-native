import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { ImageComparison } from 'base-native/image-comparison'
import { expect } from 'storybook/test'

import copy from '@/copy/image-comparison.json'
import { RoomDrawing } from '@/pages/room-drawing'

interface RoomComparisonProps {
  direction: 'ltr' | 'rtl'
  isDisabled: boolean
}

function RoomComparison({ direction, isDisabled }: RoomComparisonProps) {
  return (
    <DirectionProvider direction={direction} entrance="none">
      <ImageComparison
        after={<RoomDrawing wall="painted" />}
        afterLabel={copy.afterLabel}
        before={<RoomDrawing wall="bare" />}
        beforeLabel={copy.beforeLabel}
        disabled={isDisabled}
        entrance="none"
        label={copy.drawingLabel}
      />
    </DirectionProvider>
  )
}

const meta = {
  title: 'Image comparison',
  component: RoomComparison,
  args: { direction: 'ltr', isDisabled: false },
} satisfies Meta<typeof RoomComparison>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// The browser tells a control its width one frame after it is drawn.
function waitForWidth() {
  return new Promise(function waitTwoFrames(finish) {
    requestAnimationFrame(function waitForNextFrame() {
      requestAnimationFrame(finish)
    })
  })
}

// Takes the handle in the middle and moves it a quarter of the picture right.
async function dragAQuarterRight({ canvas, userEvent }: PlayStep) {
  await waitForWidth()

  const comparison = canvas.getByRole('slider')
  const place = comparison.getBoundingClientRect()

  function readSpot(share: number) {
    const across = place.left + place.width * share
    const down = place.top + place.height / 2

    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: comparison, coords: readSpot(0.5) },
    { target: comparison, coords: readSpot(0.6) },
    { target: comparison, coords: readSpot(0.75) },
    { keys: '[/MouseLeft]', target: comparison, coords: readSpot(0.75) },
  ])
}

async function showsMoreOfBefore(step: PlayStep) {
  await dragAQuarterRight(step)

  await expect(step.canvas.getByRole('slider')).toHaveAttribute(
    'aria-valuenow',
    '75',
  )
}

async function showsLessOfBeforeFromRightToLeft(step: PlayStep) {
  await dragAQuarterRight(step)

  await expect(step.canvas.getByRole('slider')).toHaveAttribute(
    'aria-valuenow',
    '25',
  )
}

async function movesWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const comparison = canvas.getByRole('slider')

  await userEvent.tab()
  await expect(comparison).toHaveFocus()

  await userEvent.keyboard('{ArrowRight}{ArrowRight}')
  await expect(comparison).toHaveAttribute('aria-valuenow', '60')

  await userEvent.keyboard('{Home}')
  await expect(comparison).toHaveAttribute('aria-valuetext', '0% Before')
}

async function staysWhereItIs(step: PlayStep) {
  await dragAQuarterRight(step)
  await step.userEvent.keyboard('{ArrowRight}')

  await expect(step.canvas.getByRole('slider')).toHaveAttribute(
    'aria-valuenow',
    '50',
  )
}

export const Dragged: Story = {
  play: showsMoreOfBefore,
}

export const RightToLeft: Story = {
  args: { direction: 'rtl' },
  play: showsLessOfBeforeFromRightToLeft,
}

export const Keyboard: Story = {
  play: movesWithTheKeyboard,
}

export const Disabled: Story = {
  args: { isDisabled: true },
  play: staysWhereItIs,
}

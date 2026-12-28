import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fireEvent, fn, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { SwipeAction, type SwipeRest } from 'touchmade/swipe-action'

import copy from '@/copy/swipe-action.json'
import { SwipeActionPreview } from '@/pages/swipe-action-preview'

const meta = {
  title: 'Swipe action',
  component: SwipeActionPreview,
} satisfies Meta<typeof SwipeActionPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const ROW_WIDTH = 320
const PULL_DISTANCE = 90
const TAKING_DISTANCE = 20
const tellRest = fn()

interface RightToLeftRowProps {
  defaultRest: SwipeRest
}

function RightToLeftRow({ defaultRest }: RightToLeftRowProps) {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <View style={looks.row} testID="row">
        <SwipeAction
          defaultRest={defaultRest}
          description={copy.shutDetail}
          entrance="none"
          leadingButtons={[{ name: 'pin', label: copy.pin }]}
          title={copy.shutTitle}
          trailingButtons={[{ name: 'delete', label: copy.delete }]}
          onRestChange={tellRest}
        />
      </View>
    </DirectionProvider>
  )
}

// How far the button reaches past the left and past the right end of the row.
function readOverhang({ canvas }: PlayStep, label: string) {
  const row = canvas.getByTestId('row').getBoundingClientRect()
  const button = canvas.getByRole('button', { name: label })
  const box = button.getBoundingClientRect()

  return {
    pastLeft: Math.max(0, Math.round(row.left - box.left)),
    pastRight: Math.max(0, Math.round(box.right - row.right)),
  }
}

const INSIDE_THE_ROW = { pastLeft: 0, pastRight: 0 }

function waitTwoFrames() {
  return new Promise(function afterTwoFrames(resolve) {
    requestAnimationFrame(function afterOneFrame() {
      requestAnimationFrame(resolve)
    })
  })
}

// The row measures itself after its first paint.
function waitForTheMeasure() {
  return new Promise(function afterTheMeasure(resolve) {
    setTimeout(resolve, 300)
  })
}

async function pullTheRowToTheLeft(step: PlayStep) {
  const words = step.canvas.getByText(copy.shutTitle)
  const box = words.getBoundingClientRect()
  const start = { clientX: box.x + box.width / 2, clientY: box.y + 4 }
  const taken = { ...start, clientX: start.clientX - TAKING_DISTANCE }
  const end = { ...taken, clientX: taken.clientX - PULL_DISTANCE }

  await waitForTheMeasure()

  await fireEvent.mouseDown(words, { button: 0, buttons: 1, ...start })
  await waitTwoFrames()
  // The row takes the finger on this move, and follows it from here.
  await fireEvent.mouseMove(words, { buttons: 1, ...taken })
  await waitTwoFrames()
  await fireEvent.mouseMove(words, { buttons: 1, ...end })
  await waitTwoFrames()
  await fireEvent.mouseUp(words, end)

  // The first button stands at the start of the row, which is on the right.
  await expect(tellRest).toHaveBeenLastCalledWith('leading')
  await waitFor(async function showTheFirstButton() {
    await expect(readOverhang(step, copy.pin)).toEqual(INSIDE_THE_ROW)
  })
}

async function showsTheLastButtons(step: PlayStep) {
  await waitForTheMeasure()

  await waitFor(async function showTheLastButton() {
    await expect(readOverhang(step, copy.delete)).toEqual(INSIDE_THE_ROW)
  })
}

export const Default: Story = {}

export const RightToLeftPulled: Story = {
  render: function showShutRow() {
    return <RightToLeftRow defaultRest="shut" />
  },
  play: pullTheRowToTheLeft,
}

export const RightToLeftOpen: Story = {
  render: function showOpenRow() {
    return <RightToLeftRow defaultRest="trailing" />
  },
  play: showsTheLastButtons,
}

const looks = StyleSheet.create({
  row: { width: ROW_WIDTH },
})

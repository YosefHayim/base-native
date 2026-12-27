import type { Meta, StoryObj } from '@storybook/react-native'
import { CompassField } from 'base-native/compass-field'
import { Eclipse } from 'base-native/eclipse'
import { Flock } from 'base-native/flock'
import { FoldedPaper } from 'base-native/folded-paper'
import { Listener } from 'base-native/listener'
import { Mercury } from 'base-native/mercury'
import { OneLine } from 'base-native/one-line'
import { SandPlate } from 'base-native/sand-plate'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

const meta = {
  title: 'Voice drawing',
  component: AllDrawingsTwice,
} satisfies Meta<typeof AllDrawingsTwice>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// Longer than the time between two looks at where the drawing is.
const LOOK_MILLISECONDS = 700

const drawings = [
  { name: 'one-line', Drawing: OneLine },
  { name: 'sand-plate', Drawing: SandPlate },
  { name: 'compass-field', Drawing: CompassField },
  { name: 'flock', Drawing: Flock },
  { name: 'mercury', Drawing: Mercury },
  { name: 'eclipse', Drawing: Eclipse },
  { name: 'folded-paper', Drawing: FoldedPaper },
  { name: 'listener', Drawing: Listener },
]

function AllDrawingsTwice() {
  return (
    <View style={looks.board}>
      {drawings.map(function showTwice({ name, Drawing }) {
        return (
          <View key={name}>
            <Drawing defaultState="speaking" level={0.6} size="sm" />
            <Drawing defaultState="speaking" level={0.6} size="sm" />
          </View>
        )
      })}
    </View>
  )
}

function LineUnderALongPage() {
  return (
    <View>
      <OneLine defaultState="thinking" />
      <View style={looks.longPage} />
      <Text>End of the page</Text>
    </View>
  )
}

function LineWithBrokenMicrophone() {
  const [level, setLevel] = useState(Number.NaN)

  function repairMicrophone() {
    setLevel(0.6)
  }

  return (
    <View>
      <OneLine defaultState="listening" level={level} />
      <Pressable accessibilityRole="button" onPress={repairMicrophone}>
        <Text>Repair</Text>
      </Pressable>
    </View>
  )
}

const looks = StyleSheet.create({
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  longPage: {
    height: 4000,
  },
})

function readLine(canvasElement: HTMLElement): string {
  const line = canvasElement.querySelector('[role="button"] svg path')

  return line?.getAttribute('d') ?? ''
}

function wait(milliseconds: number) {
  return new Promise(function endWait(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

async function expectMoving(canvasElement: HTMLElement) {
  const lineBefore = readLine(canvasElement)

  await waitFor(async function isDrawnAgain() {
    await expect(readLine(canvasElement)).not.toBe(lineBefore)
  })
}

async function expectResting(canvasElement: HTMLElement) {
  await wait(LOOK_MILLISECONDS)

  const lineBefore = readLine(canvasElement)

  await wait(300)
  await expect(readLine(canvasElement)).toBe(lineBefore)
}

function showPage(visibility: 'hidden' | 'visible') {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: visibility,
  })
  document.dispatchEvent(new Event('visibilitychange'))
}

async function leaveAndComeBack({ canvasElement }: PlayStep) {
  await expectMoving(canvasElement)

  showPage('hidden')
  await expectResting(canvasElement)

  showPage('visible')
  Reflect.deleteProperty(document, 'visibilityState')
  await expectMoving(canvasElement)
}

async function scrollAwayAndBack({ canvas, canvasElement }: PlayStep) {
  await expectMoving(canvasElement)

  canvas.getByText('End of the page').scrollIntoView()
  await expectResting(canvasElement)

  canvas.getByRole('button', { name: 'Stop' }).scrollIntoView()
  await expectMoving(canvasElement)
}

async function drawAfterARepair({
  canvas,
  canvasElement,
  userEvent,
}: PlayStep) {
  await expectMoving(canvasElement)
  await userEvent.click(canvas.getByRole('button', { name: 'Repair' }))
  await expectMoving(canvasElement)
  await expect(readLine(canvasElement)).not.toContain('NaN')
}

async function keepTheirOwnPaint({ canvasElement }: PlayStep) {
  const paints = canvasElement.querySelectorAll('svg defs [id]')
  const paintIds = Array.from(paints, function readId(paint) {
    return paint.id
  })

  // Four of the eight drawings use a paint, and each one shows twice.
  await expect(paintIds).toHaveLength(8)
  await expect(new Set(paintIds).size).toBe(paintIds.length)
}

export const TwoOnOnePage: Story = {
  play: keepTheirOwnPaint,
}

export const RestsWhileTheAppIsAway: Story = {
  render: LineUnderALongPage,
  play: leaveAndComeBack,
}

export const RestsWhenScrolledAway: Story = {
  render: LineUnderALongPage,
  play: scrollAwayAndBack,
}

export const DrawsAfterABrokenMicrophone: Story = {
  render: LineWithBrokenMicrophone,
  play: drawAfterARepair,
}

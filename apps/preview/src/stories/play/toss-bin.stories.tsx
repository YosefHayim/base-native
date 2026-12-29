import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { View } from 'react-native'
import { createEvent, expect, fireEvent } from 'storybook/test'
import { Button } from 'touchmade/button'
import { TossBin } from 'touchmade/toss-bin'

import copy from '@/copy/toss-bin.json'
import { TossBinExamples } from '@/examples/play/toss-bin-examples'
import { TossBinShowcase } from '@/examples/play/toss-bin-showcase'
import { wait, waitForFirstLayout, waitForFrame } from '@/stories/steps/wait'

const meta = {
  title: 'Toss bin',
  component: TossBinShowcase,
} satisfies Meta<typeof TossBinShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

interface Drag {
  right: number
  down: number
  // Resting before the end means that only the place counts, not the speed.
  restsAtTheEnd: boolean
  beforeLettingGo?: () => Promise<void>
}

const BETWEEN_MOVES_MILLISECONDS = 12
const RESTING_MILLISECONDS = 150

// The browser writes on an event when it happened. A hand is as quick on a slow
// computer as on a fast one, so the story writes the time of the hand on it.
function happenAt(event: Event, milliseconds: number) {
  Object.defineProperty(event, 'timeStamp', { value: milliseconds })

  return event
}

async function drag(
  part: HTMLElement,
  { right, down, restsAtTheEnd, beforeLettingGo }: Drag,
) {
  await waitForFirstLayout()

  const edges = part.getBoundingClientRect()
  const startX = edges.left + edges.width / 2
  const startY = edges.top + edges.height / 2

  let handTime = performance.now()

  const press = createEvent.mouseDown(part, {
    buttons: 1,
    clientX: startX,
    clientY: startY,
  })

  fireEvent(part, happenAt(press, handTime))

  for (const share of [0.25, 0.5, 0.75, 1]) {
    handTime += BETWEEN_MOVES_MILLISECONDS

    const move = createEvent.mouseMove(part, {
      buttons: 1,
      clientX: startX + right * share,
      clientY: startY + down * share,
    })

    await waitForFrame()
    fireEvent(part, happenAt(move, handTime))
  }

  if (restsAtTheEnd) {
    handTime += RESTING_MILLISECONDS
  }

  await beforeLettingGo?.()

  const release = createEvent.mouseUp(part, {
    clientX: startX + right,
    clientY: startY + down,
  })

  fireEvent(part, happenAt(release, handTime))
}

async function flickInAndPullOut({ canvas }: PlayStep) {
  await drag(canvas.getByRole('button', { name: 'Toss Gym code' }), {
    right: 20,
    down: 80,
    restsAtTheEnd: false,
  })
  await expect(await canvas.findByText('1 in the bin')).toBeVisible()

  const [bin] = canvas
    .getAllByRole('button', { name: 'Take Gym code back out' })
    .slice(-1)

  if (bin == null) {
    throw new Error('The bin is missing.')
  }

  // Not high enough: it falls back into the bin.
  await drag(bin, { right: 0, down: -30, restsAtTheEnd: true })
  await expect(canvas.getByText('1 in the bin')).toBeVisible()

  await drag(bin, { right: 0, down: -190, restsAtTheEnd: true })
  await expect(await canvas.findByText('The bin is empty')).toBeVisible()
  await expect(
    await canvas.findByRole('button', { name: 'Toss Gym code' }),
  ).toBeVisible()
}

async function missTheBin({ canvas }: PlayStep) {
  const note = canvas.getByRole('button', { name: 'Toss Lamp receipt' })

  await drag(note, { right: 10, down: -120, restsAtTheEnd: false })
  await expect(canvas.getByText('The bin is empty')).toBeVisible()

  // Moved a little and put down again, without a throw.
  await drag(canvas.getByRole('button', { name: 'Toss Gym code' }), {
    right: 0,
    down: 30,
    restsAtTheEnd: true,
  })
  await expect(canvas.getByText('The bin is empty')).toBeVisible()
}

async function useTheKeyboard({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'Toss Gym code' }).focus()
  await userEvent.keyboard('{Enter}')
  canvas.getByRole('button', { name: 'Toss Gift for Noor' }).focus()
  await userEvent.keyboard(' ')
  await expect(await canvas.findByText('2 in the bin')).toBeVisible()

  // The first one lies below the other, and its empty place still finds it.
  canvas.getByRole('button', { name: 'Take Gym code back out' }).focus()
  await userEvent.keyboard('{Enter}')
  await expect(await canvas.findByText('1 in the bin')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Toss Gym code' }),
  ).toBeInTheDocument()
}

async function useAScreenReader({ canvas }: PlayStep) {
  // A screen reader presses like this, without a mouse or a finger.
  canvas.getByRole('button', { name: 'Toss Gym code' }).click()

  await expect(
    await canvas.findByText('Gym code is in the bin'),
  ).toBeInTheDocument()
}

async function emptyForGood({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Toss Gym code' }))
  await userEvent.click(
    await canvas.findByRole('button', { name: copy.showcase.empty }),
  )

  await expect(await canvas.findByText('The bin is empty')).toBeVisible()
  await expect(
    canvas.queryByRole('button', { name: 'Toss Gym code' }),
  ).toBeNull()
}

async function followTheApp({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Toss Webinar invite' }),
  )
  await userEvent.click(canvas.getByRole('button', { name: copy.appUndo }))

  await expect(
    await canvas.findByRole('button', { name: 'Toss Webinar invite' }),
  ).toBeVisible()
}

async function keepLockedThings({ canvas, userEvent }: PlayStep) {
  const contract = canvas.getByRole('button', { name: 'Toss Signed contract' })

  contract.focus()
  await userEvent.keyboard('{Enter}')
  await drag(contract, { right: 40, down: 120, restsAtTheEnd: false })
  await expect(contract).toHaveAccessibleName('Toss Signed contract')
}

function showExamples() {
  return <TossBinExamples />
}

// An app that changes the bin itself, for example because another phone did.
function BinOfAnApp() {
  const [tossedIds, setTossedIds] = useState<readonly string[]>([])

  function tossGymCode() {
    setTossedIds(['gym'])
  }

  function bringAllBack() {
    setTossedIds([])
  }

  return (
    <View>
      <TossBin
        onTossedIdsChange={setTossedIds}
        things={copy.showcase.things}
        tossedIds={tossedIds}
      />
      <Button label="App tosses" onPress={tossGymCode} />
      <Button label="App brings back" onPress={bringAllBack} />
    </View>
  )
}

function showBinOfAnApp() {
  return <BinOfAnApp />
}

function findBin(canvas: PlayStep['canvas'], name: string) {
  const bin = canvas.getAllByRole('button', { name }).at(-1)

  if (bin == null) {
    throw new Error('The bin is missing.')
  }

  return bin
}

async function tossTwiceAtOnce({ canvas }: PlayStep) {
  const note = canvas.getByRole('button', { name: 'Toss Gym code' })
  const noteEdges = note.getBoundingClientRect()
  const binEdges = findBin(canvas, 'The bin is empty').getBoundingClientRect()

  await drag(note, {
    right:
      binEdges.left +
      binEdges.width / 2 -
      (noteEdges.left + noteEdges.width / 2),
    down: binEdges.top - noteEdges.top,
    restsAtTheEnd: true,
    async beforeLettingGo() {
      canvas.getByRole('button', { name: 'App tosses' }).click()
      await wait(50)
    },
  })

  await wait(50)
  await expect(canvas.getByText('1 in the bin')).toBeVisible()
}

async function emptyDuringAPull({ canvas }: PlayStep) {
  canvas.getByRole('button', { name: 'App tosses' }).click()
  await expect(await canvas.findByText('1 in the bin')).toBeVisible()

  await drag(findBin(canvas, 'Take Gym code back out'), {
    right: 0,
    down: -90,
    restsAtTheEnd: true,
    async beforeLettingGo() {
      canvas.getByRole('button', { name: 'App brings back' }).click()
      await wait(50)
    },
  })

  // Not a second time, as a paper that hangs in the air.
  await expect(canvas.getAllByText('Gym code')).toHaveLength(1)
  await expect(canvas.getByText('Gym code')).toBeVisible()
}

function touchAt(target: HTMLElement, down: number) {
  const edges = target.getBoundingClientRect()
  const touch = new Touch({
    identifier: 1,
    target,
    clientX: edges.left + edges.width / 2,
    clientY: edges.top + edges.height / 2 + down,
  })

  return { touches: [touch], changedTouches: [touch], cancelable: true }
}

async function cancelATouch({ canvas }: PlayStep) {
  canvas.getByRole('button', { name: 'App tosses' }).click()
  await expect(await canvas.findByText('1 in the bin')).toBeVisible()

  const bin = findBin(canvas, 'Take Gym code back out')
  const { changedTouches } = touchAt(bin, 0)

  fireEvent.touchStart(bin, touchAt(bin, 0))
  await wait(12)
  fireEvent.touchCancel(bin, { touches: [], changedTouches })
  await wait(50)

  await expect(canvas.getByText('1 in the bin')).toBeVisible()
}

// The browser scrolls when nobody stops the first move of a finger.
async function scrollOverTheThings({ canvas }: PlayStep) {
  const note = canvas.getByRole('button', { name: 'Toss Gym code' })
  const { changedTouches } = touchAt(note, 0)

  await expect(getComputedStyle(note).touchAction).toBe('auto')

  fireEvent.touchStart(note, touchAt(note, 0))
  await expect(fireEvent.touchMove(note, touchAt(note, -12))).toBe(true)
  fireEvent.touchCancel(note, { touches: [], changedTouches })

  fireEvent.touchStart(note, touchAt(note, 0))
  await expect(fireEvent.touchMove(note, touchAt(note, 12))).toBe(false)
  fireEvent.touchCancel(note, { touches: [], changedTouches })
}

export const TossedByTheAppInTheHand: Story = {
  render: showBinOfAnApp,
  play: tossTwiceAtOnce,
}

export const EmptiedDuringAPull: Story = {
  render: showBinOfAnApp,
  play: emptyDuringAPull,
}

export const TouchThatIsCancelled: Story = {
  render: showBinOfAnApp,
  play: cancelATouch,
}

export const ScrolledOver: Story = { play: scrollOverTheThings }

export const FlickedInAndPulledOut: Story = { play: flickInAndPullOut }

export const Missed: Story = { play: missTheBin }

export const WithTheKeyboard: Story = { play: useTheKeyboard }

export const WithAScreenReader: Story = { play: useAScreenReader }

export const EmptiedForGood: Story = { play: emptyForGood }

export const UndoneByTheApp: Story = {
  render: showExamples,
  play: followTheApp,
}

export const Disabled: Story = { render: showExamples, play: keepLockedThings }

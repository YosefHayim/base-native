import type { Meta, StoryObj } from '@storybook/react-native'
import { type ComponentProps, Profiler } from 'react'
import { expect, fireEvent, fn, waitFor, within } from 'storybook/test'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import { DotGlobe } from 'touchmade/dot-globe'

import copy from '@/copy/dot-globe.json'
import { DotGlobeShowcase } from '@/examples/maps-and-places/dot-globe-showcase'

import {
  wait,
  waitForFirstLayout,
  waitForTwoFrames,
} from '@/stories/steps/wait'

const LISBON = { latitude: 38.72, longitude: -9.14 }
const PACIFIC = { latitude: 20, longitude: -160 }

const meta = {
  title: 'Dot globe',
  component: DotGlobe,
  args: {
    arcs: copy.parcels,
    defaultCenter: LISBON,
    entrance: 'none',
    onValueChange: fn(),
    places: copy.cities,
    style: { width: 390, height: 480 },
  },
  render: showStillGlobe,
} satisfies Meta<typeof DotGlobe>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type GlobeProps = ComponentProps<typeof DotGlobe>

// Without movement every answer is on the screen at once.
const stillDesign = createDesign({ motion: { speed: 'off' } })
const BETWEEN_MOVES_MILLISECONDS = 16

function showStillGlobe(args: GlobeProps) {
  return (
    <DesignProvider design={stillDesign}>
      <DotGlobe {...args} />
    </DesignProvider>
  )
}

function showMovingGlobe(args: GlobeProps) {
  return <DotGlobe {...args} />
}

function showRightToLeft(args: GlobeProps) {
  return (
    <DirectionProvider direction="rtl">
      {showStillGlobe(args)}
    </DirectionProvider>
  )
}

function findMiddle(globe: HTMLElement) {
  const { left, top, width, height } = globe.getBoundingClientRect()

  return { clientX: left + width / 2, clientY: top + height / 2 }
}

function pressMiddle(globe: HTMLElement) {
  const middle = findMiddle(globe)

  fireEvent.mouseDown(globe, { buttons: 1, ...middle })
  fireEvent.mouseUp(globe, middle)
}

async function dragSideways(globe: HTMLElement, right: number) {
  const { clientX, clientY } = findMiddle(globe)

  fireEvent.mouseDown(globe, { buttons: 1, clientX, clientY })

  for (const share of [0.25, 0.5, 0.75, 1]) {
    // React Native ignores a second move within the same millisecond.
    await wait(BETWEEN_MOVES_MILLISECONDS)
    fireEvent.mouseMove(globe, {
      buttons: 1,
      clientX: clientX + right * share,
      clientY,
    })
  }

  fireEvent.mouseUp(globe, { clientX: clientX + right, clientY })
}

// The globe learns its size a moment after it is drawn, so the first press may
// come too early.
async function openLisbon({ canvas }: PlayStep) {
  await waitFor(function pressUntilOpen() {
    pressMiddle(canvas.getByRole('application'))
    expect(canvas.getByText('The roastery')).toBeVisible()
  })
}

async function openPlaceInFront(step: PlayStep) {
  await openLisbon(step)
  await expect(step.args.onValueChange).toHaveBeenCalledWith('lisbon')
}

export const PressedPlaceOpens: Story = {
  play: openPlaceInFront,
}

async function pressSea(step: PlayStep) {
  const { canvas, args } = step

  await openLisbon(step)
  await dragSideways(canvas.getByRole('application'), 60)
  pressMiddle(canvas.getByRole('application'))

  await waitFor(function seesNoCard() {
    expect(canvas.queryByText('The roastery')).toBeNull()
  })
  await expect(args.onValueChange).toHaveBeenLastCalledWith(null)
}

export const PressOnTheSeaClosesThePlace: Story = {
  play: pressSea,
}

async function turnByHand({ canvas, args }: PlayStep) {
  await waitForFirstLayout()

  const globe = canvas.getByRole('application')

  await dragSideways(globe, 90)
  await expect(args.onValueChange).not.toHaveBeenCalled()

  pressMiddle(globe)
  await expect(canvas.queryByText('The roastery')).toBeNull()

  await dragSideways(globe, -90)
  pressMiddle(globe)
  await expect(await canvas.findByText('The roastery')).toBeVisible()
}

async function addSecondFinger(step: PlayStep) {
  await waitForFirstLayout()

  const globe = step.canvas.getByRole('application')
  const { clientX, clientY } = findMiddle(globe)

  function createFinger(identifier: number, right: number) {
    return new Touch({
      identifier,
      target: globe,
      clientX: clientX + right,
      clientY,
      pageX: clientX + right + window.scrollX,
      pageY: clientY + window.scrollY,
    })
  }

  function touchWith(touches: Touch[], changedTouches = touches) {
    return { touches, targetTouches: touches, changedTouches }
  }

  const first = createFinger(0, 0)
  const second = createFinger(1, 120)

  fireEvent.touchStart(globe, touchWith([first]))
  await wait(BETWEEN_MOVES_MILLISECONDS)
  fireEvent.touchMove(globe, touchWith([createFinger(0, 20)]))
  await wait(BETWEEN_MOVES_MILLISECONDS)
  fireEvent.touchMove(globe, touchWith([first]))

  // It lands and both go up together, so the globe stays where it was.
  fireEvent.touchStart(globe, touchWith([first, second], [second]))
  await wait(BETWEEN_MOVES_MILLISECONDS)
  fireEvent.touchMove(globe, touchWith([first, second], [second]))
  await wait(BETWEEN_MOVES_MILLISECONDS)
  fireEvent.touchMove(globe, touchWith([first, second], [second]))
  fireEvent.touchEnd(globe, touchWith([], [first, second]))

  await openLisbon(step)
}

export const SecondFingerNeverMakesItJump: Story = {
  play: addSecondFinger,
}

async function moveTwoFingers(step: PlayStep) {
  await waitForFirstLayout()

  const globe = step.canvas.getByRole('application')
  const { clientX, clientY } = findMiddle(globe)

  async function moveBy(right: number, changedIndex: number) {
    const touches = [0, 120].map(function createFinger(place, identifier) {
      return new Touch({
        identifier,
        target: globe,
        clientX: clientX + place + right,
        clientY,
        pageX: clientX + place + right + window.scrollX,
        pageY: clientY + window.scrollY,
      })
    })

    await wait(BETWEEN_MOVES_MILLISECONDS)
    fireEvent.touchMove(globe, {
      touches,
      targetTouches: touches,
      changedTouches: touches.slice(changedIndex),
    })

    return touches
  }

  const touches = await moveBy(0, 0)

  // A browser names whichever finger moved, and here they take turns.
  fireEvent.touchStart(globe, {
    touches,
    targetTouches: touches,
    changedTouches: touches,
  })
  await moveBy(20, 0)
  await moveBy(0, 1)
  await moveBy(0, 0)
  await moveBy(0, 1)
  fireEvent.touchEnd(globe, {
    touches: [],
    targetTouches: [],
    changedTouches: touches,
  })

  await openLisbon(step)
}

export const TwoFingersTurnItAsOne: Story = {
  play: moveTwoFingers,
}

export const FingerTurnsTheGlobe: Story = {
  play: turnByHand,
}

async function chooseInList({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: '9 places' }))
  await userEvent.click(canvas.getByText('Tokyo'))

  await expect(args.onValueChange).toHaveBeenCalledWith('tokyo')
  await expect(await canvas.findByText('63 parcels')).toBeVisible()

  // Tokyo was behind the globe, and now a press on the middle finds it.
  await userEvent.click(canvas.getByRole('button', { name: 'Close' }))
  pressMiddle(canvas.getByRole('application'))
  await expect(await canvas.findByText('63 parcels')).toBeVisible()
}

export const PlaceFromTheListTurnsToTheFront: Story = {
  play: chooseInList,
}

async function turnWithKeys({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  canvas.getByRole('application').focus()
  await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')
  pressMiddle(canvas.getByRole('application'))
  await expect(canvas.queryByText('The roastery')).toBeNull()

  await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}')
  pressMiddle(canvas.getByRole('application'))
  await expect(await canvas.findByText('The roastery')).toBeVisible()
}

export const ArrowKeysTurnTheGlobe: Story = {
  play: turnWithKeys,
}

async function stopGlobe({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Stop the globe' }))
  await expect(
    canvas.getByRole('button', { name: 'Turn the globe' }),
  ).toBeVisible()
}

export const ButtonStopsTheGlobe: Story = {
  render: showMovingGlobe,
  play: stopGlobe,
}

async function hasNoStopButton({ canvas }: PlayStep) {
  await expect(
    canvas.queryByRole('button', { name: 'Stop the globe' }),
  ).toBeNull()
}

export const LessMotionStandsStill: Story = {
  play: hasNoStopButton,
}

const countDrawing = fn()

function showCountedGlobe(args: GlobeProps) {
  return (
    <Profiler id="globe" onRender={countDrawing}>
      <DotGlobe {...args} />
    </Profiler>
  )
}

async function expectNoDrawing() {
  countDrawing.mockClear()

  await waitForTwoFrames()
  await waitForTwoFrames()
  await waitForTwoFrames()

  await expect(countDrawing).not.toHaveBeenCalled()
}

async function drawNothing() {
  await waitFor(expectNoDrawing, { timeout: 5000 })
}

export const TurnedOnlyByHandItRests: Story = {
  args: { turnsAlone: false },
  render: showCountedGlobe,
  play: drawNothing,
}

export const OpenPlaceStandsStill: Story = {
  args: { defaultValue: 'lisbon' },
  render: showCountedGlobe,
  play: drawNothing,
}

async function stopAndRest(step: PlayStep) {
  await stopGlobe(step)
  await drawNothing()
}

export const StoppedGlobeRests: Story = {
  render: showCountedGlobe,
  play: stopAndRest,
}

function readDrawing(globe: HTMLElement) {
  return globe.querySelector('path')?.getAttribute('d')
}

async function chooseTwice({ canvas, userEvent }: PlayStep) {
  const globe = canvas.getByRole('application')
  const listButton = canvas.getByRole('button', { name: '9 places' })

  async function chooseLisbon() {
    await userEvent.click(listButton)
    await userEvent.click(
      within(canvas.getByRole('group', { name: '9 places' })).getByText(
        'Lisbon',
      ),
    )
  }

  await waitForFirstLayout()
  await chooseLisbon()
  await expect(listButton).toHaveFocus()
  await waitForTwoFrames()

  const drawnInFront = readDrawing(globe)

  await dragSideways(globe, 90)
  await waitFor(async function isTurnedAway() {
    await expect(readDrawing(globe)).not.toBe(drawnInFront)
  })
  await chooseLisbon()
  await waitFor(async function isInFrontAgain() {
    await expect(readDrawing(globe)).toBe(drawnInFront)
  })

  // React Native Web hands a press to the newest drawing only a moment later.
  await waitForTwoFrames()

  // Beside the place, this press would close its card.
  pressMiddle(globe)
  await waitForTwoFrames()
  await expect(await canvas.findByText('The roastery')).toBeVisible()
}

export const SamePlaceTurnsBackToTheFront: Story = {
  play: chooseTwice,
}

async function goBackInBrowser(step: PlayStep) {
  step.canvas.getByRole('application').focus()
  await step.userEvent.keyboard('{Alt>}{ArrowLeft}{ArrowLeft}{ArrowLeft}{/Alt}')
  await openLisbon(step)
}

export const BrowserKeepsItsOwnKeys: Story = {
  play: goBackInBrowser,
}

async function tellTheApp({ canvas, args }: PlayStep) {
  await waitForFirstLayout()

  await dragSideways(canvas.getByRole('application'), 60)
  await expect(args.onLiftedChange).toHaveBeenNthCalledWith(1, true)
  await expect(args.onLiftedChange).toHaveBeenLastCalledWith(false)
}

export const DragTellsTheAppToHoldItsPage: Story = {
  args: { onLiftedChange: fn() },
  play: tellTheApp,
}

export const OverThePacific: Story = {
  args: { arcs: copy.journey, defaultCenter: PACIFIC },
}

export const WithoutPlaces: Story = {
  args: { places: [], arcs: [] },
}

export const RightToLeft: Story = {
  args: { defaultValue: 'lisbon' },
  render: showRightToLeft,
}

export const InAnApp: Story = {
  render: DotGlobeShowcase,
}

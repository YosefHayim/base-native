import type { Meta, StoryObj } from '@storybook/react-native'
import type { ComponentProps } from 'react'
import { expect, fireEvent, fn, waitFor } from 'storybook/test'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import { DotGlobe } from 'touchmade/dot-globe'

import copy from '@/copy/dot-globe.json'
import { DotGlobeShowcase } from '@/pages/dot-globe-showcase'

import { waitMilliseconds } from './drag'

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
    await waitMilliseconds(BETWEEN_MOVES_MILLISECONDS)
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
  const globe = canvas.getByRole('application')

  await dragSideways(globe, 90)
  await expect(args.onValueChange).not.toHaveBeenCalled()

  pressMiddle(globe)
  await expect(canvas.queryByText('The roastery')).toBeNull()

  await dragSideways(globe, -90)
  pressMiddle(globe)
  await expect(await canvas.findByText('The roastery')).toBeVisible()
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

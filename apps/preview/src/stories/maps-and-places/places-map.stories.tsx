import type { Meta, StoryObj } from '@storybook/react-native'
import { type ComponentProps, useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { expect, fireEvent, fn, waitFor, within } from 'storybook/test'
import { Button } from 'touchmade/button'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import { PlacesMap } from 'touchmade/places-map'

import copy from '@/copy/places-map.json'
import {
  createManyPlaces,
  exampleTiles,
  housePlaces,
  lostTiles,
} from '@/examples/maps-and-places/places-map-example-data'
import { PlacesMapShowcase } from '@/examples/maps-and-places/places-map-showcase'

import { wait } from '@/stories/steps/wait'

const meta = {
  title: 'Places map',
  component: PlacesMap,
  args: {
    entrance: 'none',
    onValueChange: fn(),
    onViewChange: fn(),
    places: copy.lighthouses,
    style: { width: 390, height: 520 },
  },
  render: showStillMap,
} satisfies Meta<typeof PlacesMap>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type MapProps = ComponentProps<typeof PlacesMap>

interface Finger {
  clientX: number
  clientY: number
}

// Without movement every answer is on the screen at once.
const stillDesign = createDesign({ motion: { speed: 'off' } })
const BETWEEN_MOVES_MILLISECONDS = 16
const REST_MILLISECONDS = 80

function showStillMap(args: MapProps) {
  return (
    <DesignProvider design={stillDesign}>
      <PlacesMap {...args} />
    </DesignProvider>
  )
}

function showRightToLeft(args: MapProps) {
  return (
    <DirectionProvider direction="rtl">{showStillMap(args)}</DirectionProvider>
  )
}

function findMap({ canvas }: PlayStep) {
  const surface = canvas.getByRole('application').parentElement

  if (surface == null) {
    throw new Error('The map has no surface')
  }

  return surface
}

function readMiddle(element: Element) {
  const { left, top, width, height } = element.getBoundingClientRect()

  return { clientX: left + width / 2, clientY: top + height / 2 }
}

async function dragMap(surface: HTMLElement, right: number, down: number) {
  const start = readMiddle(surface)
  const steps = [0.25, 0.5, 0.75, 1]

  fireEvent.mouseDown(surface, { buttons: 1, ...start })

  for (const share of steps) {
    // React Native ignores a second move within the same millisecond.
    await wait(BETWEEN_MOVES_MILLISECONDS)
    fireEvent.mouseMove(surface, {
      buttons: 1,
      clientX: start.clientX + right * share,
      clientY: start.clientY + down * share,
    })
  }

  // A mouse that rests before it lets go doesn't throw the map.
  await wait(REST_MILLISECONDS)
  fireEvent.mouseUp(surface, {
    clientX: start.clientX + right,
    clientY: start.clientY + down,
  })
}

async function pinchMap(surface: HTMLElement, ends: Finger[][]) {
  function touchWith(fingers: Finger[]) {
    const touches = fingers.map(function createTouch(finger, identifier) {
      return new Touch({
        identifier,
        target: surface,
        pageX: finger.clientX + window.scrollX,
        pageY: finger.clientY + window.scrollY,
        ...finger,
      })
    })

    return { touches, targetTouches: touches, changedTouches: touches }
  }

  const [start = []] = ends

  fireEvent.touchStart(surface, touchWith(start))

  for (const fingers of ends) {
    await wait(BETWEEN_MOVES_MILLISECONDS)
    fireEvent.touchMove(surface, touchWith(fingers))
  }

  fireEvent.touchEnd(surface, { ...touchWith(ends.at(-1) ?? []), touches: [] })
}

async function openGroup({ canvas, userEvent }: PlayStep) {
  await userEvent.click(await canvas.findByRole('button', { name: '2 places' }))

  await expect(canvas.queryByRole('button', { name: '2 places' })).toBeNull()
  await expect(
    canvas.getByRole('button', { name: 'Farol Velho' }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Boca do Mar' }),
  ).toBeVisible()
}

export const PressedGroupComesApart: Story = {
  args: {
    places: copy.lighthouses.slice(0, 2),
    defaultView: { latitude: 45, longitude: 0, zoom: 3 },
  },
  play: openGroup,
}

async function openSharedAddress({ canvas, userEvent, args }: PlayStep) {
  const [cafe, studio] = copy.house

  await userEvent.click(await canvas.findByRole('button', { name: '3 places' }))

  const list = within(canvas.getByRole('group', { name: '3 places' }))

  await expect(list.getByText(cafe?.title ?? '')).toBeVisible()
  await userEvent.click(list.getByText(studio?.title ?? ''))

  await expect(args.onValueChange).toHaveBeenLastCalledWith(studio?.id)
  await expect(
    canvas.getByRole('group', { name: studio?.title ?? '' }),
  ).toBeVisible()
}

export const PlacesAtOneAddressOpenAsAList: Story = {
  args: { places: housePlaces, tiles: exampleTiles },
  play: openSharedAddress,
}

async function dragToTheEast(step: PlayStep) {
  await step.canvas.findByRole('button', { name: '2 places in view' })
  await dragMap(findMap(step), -128, 0)

  // At zoom 3 the world is 2048 wide, so 128 of it are 22.5 degrees.
  await expect(step.args.onViewChange).toHaveBeenLastCalledWith({
    latitude: expect.closeTo(0, 6),
    longitude: expect.closeTo(-147.5, 6),
    zoom: 3,
  })
}

export const FingerMovesTheMap: Story = {
  args: { defaultView: { latitude: 0, longitude: -170, zoom: 3 } },
  play: dragToTheEast,
}

async function zoomOnFerry(step: PlayStep) {
  const { canvas } = step
  const ferry = await canvas.findByRole('button', {
    name: copy.houseNeighbor.title,
  })
  const place = readMiddle(ferry)
  const surface = findMap(step)

  // Until the map was pressed once, the wheel belongs to the page.
  fireEvent.wheel(surface, { ...place, deltaY: -240 })
  await expect(step.args.onViewChange).not.toHaveBeenCalled()

  fireEvent.wheel(surface, { ...place, deltaY: -40, ctrlKey: true })
  await waitFor(function isCloser() {
    return expect(step.args.onViewChange).toHaveBeenCalled()
  })

  const nextPlace = readMiddle(ferry)

  // The pin stands above its spot, so it moves by less than its own height.
  await expect(Math.abs(nextPlace.clientX - place.clientX)).toBeLessThan(2)
  await expect(Math.abs(nextPlace.clientY - place.clientY)).toBeLessThan(16)
}

export const WheelZoomsAroundThePointer: Story = {
  args: {
    places: housePlaces,
    defaultView: { latitude: 41.1399, longitude: -8.617, zoom: 14 },
    tiles: exampleTiles,
  },
  play: zoomOnFerry,
}

async function spreadTwoFingers(step: PlayStep) {
  await step.canvas.findByRole('button', { name: 'Ilha Pequena' })

  const surface = findMap(step)
  const { clientX, clientY } = readMiddle(surface)

  function spread(distance: number) {
    return [
      { clientX: clientX - distance / 2, clientY },
      { clientX: clientX + distance / 2, clientY },
    ]
  }

  await pinchMap(surface, [spread(80), spread(80), spread(160), spread(320)])

  // Four times as far apart is two steps closer.
  await expect(step.args.onViewChange).toHaveBeenLastCalledWith({
    latitude: expect.closeTo(40, 3),
    longitude: expect.closeTo(0, 3),
    zoom: expect.closeTo(5, 3),
  })
}

export const TwoFingersZoom: Story = {
  args: { defaultView: { latitude: 40, longitude: 0, zoom: 3 } },
  play: spreadTwoFingers,
}

async function browseWithKeys(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await canvas.findByRole('button', { name: '26 places in view' })
  canvas.getByRole('application').focus()
  await userEvent.keyboard('+-{ArrowLeft}')
  await expect(args.onViewChange).toHaveBeenCalledTimes(3)

  const listButton = canvas.getByRole('button', { name: '26 places in view' })

  listButton.focus()
  await userEvent.keyboard('{Enter}')
  await userEvent.tab()
  await expect(
    canvas.getByRole('button', { name: 'Farol Velho Portugal, 3 rooms' }),
  ).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect(args.onValueChange).toHaveBeenLastCalledWith('farol')

  await userEvent.click(canvas.getByRole('button', { name: 'Close' }))
  await expect(args.onValueChange).toHaveBeenLastCalledWith(null)
  await expect(listButton).toHaveFocus()
}

export const KeysReachEveryPlace: Story = {
  play: browseWithKeys,
}

async function lookOffline(step: PlayStep) {
  const { canvas, canvasElement } = step

  await canvas.findByText(copy.credit)
  await waitFor(function hasNoHoles() {
    return expect(canvasElement.querySelectorAll('img')).toHaveLength(0)
  })

  const land = canvasElement.querySelector('path[stroke-dasharray]')

  await expect(land?.getAttribute('d')).not.toBe('')
  await expect(canvas.getByText(copy.credit)).toBeVisible()
}

export const WithoutAConnectionTheLandStays: Story = {
  args: {
    tiles: lostTiles,
    defaultView: { latitude: 48, longitude: 4, zoom: 4 },
  },
  play: lookOffline,
}

const askForLocation = fn(async function refuse() {
  return null
})

async function askOnlyWhenPressed({ canvas, userEvent }: PlayStep) {
  const button = await canvas.findByRole('button', { name: 'Go to my place' })

  await expect(askForLocation).not.toHaveBeenCalled()
  await userEvent.click(button)
  await expect(askForLocation).toHaveBeenCalledTimes(1)
  await expect(
    (await canvas.findAllByText('Your place could not be found'))[0],
  ).toBeVisible()
}

export const LocationIsAskedOnlyAfterAPress: Story = {
  args: { onFindMyPlace: askForLocation },
  play: askOnlyWhenPressed,
}

async function comparePlaces({ canvas }: PlayStep) {
  const west = await canvas.findByRole('button', { name: 'Ula Light' })
  const east = canvas.getByRole('button', { name: 'Southern Lens' })

  // The date line lies between them, and west stays on the left in Hebrew too.
  await expect(readMiddle(east).clientX).toBeLessThan(readMiddle(west).clientX)
}

export const RightToLeftNeverMirrorsTheMap: Story = {
  args: { defaultView: { latitude: -20, longitude: 165, zoom: 3 } },
  render: showRightToLeft,
  play: comparePlaces,
}

async function moveManyPlaces(step: PlayStep) {
  await step.canvas.findByRole('button', { name: '500 places in view' })
  await dragMap(findMap(step), 90, 0)
  await expect(step.args.onViewChange).toHaveBeenCalledTimes(1)
}

export const FiveHundredPlaces: Story = {
  args: { places: createManyPlaces(500) },
  play: moveManyPlaces,
}

async function dragFromPin({ canvas, args }: PlayStep) {
  const pin = await canvas.findByRole('button', { name: 'Farol Velho' })

  await dragMap(pin, 60, 20)
  // A browser sends a click after every drag.
  fireEvent.click(pin)
  await expect(args.onViewChange).toHaveBeenCalled()
  await expect(args.onValueChange).not.toHaveBeenCalled()

  await wait(REST_MILLISECONDS)
  fireEvent.click(canvas.getByRole('button', { name: 'Farol Velho' }))
  await expect(args.onValueChange).toHaveBeenCalledWith('farol')
}

export const DragFromAPinOpensNothing: Story = {
  args: {
    places: copy.lighthouses.slice(0, 1),
    defaultView: { latitude: 38, longitude: -9, zoom: 4 },
  },
  play: dragFromPin,
}

function AppThatChooses(args: MapProps) {
  const [value, setValue] = useState<string | null>(null)

  function handlePress() {
    setValue('lau')
  }

  return (
    <View>
      <Button label="Show Fiji" onPress={handlePress} />
      {showStillMap({ ...args, value })}
    </View>
  )
}

async function chooseFromTheApp({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('button', { name: 'Costa Prata' })
  await expect(
    canvas.queryByRole('button', { name: 'Reef Lantern' }),
  ).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Show Fiji' }))
  await expect(
    await canvas.findByRole('button', { name: 'Reef Lantern' }),
  ).toBeVisible()
}

export const PlaceChosenByTheAppComesIntoView: Story = {
  args: { defaultView: { latitude: 40, longitude: -8, zoom: 6 } },
  render: AppThatChooses,
  play: chooseFromTheApp,
}

const onePlace = copy.lighthouses.slice(0, 1)
const farPlaces = copy.lighthouses.filter(function isFar({ id }) {
  return id == 'lau' || id == 'misaki'
})

function AppThatLoadsPlaces(args: MapProps) {
  const [loadedPlaces, setLoadedPlaces] = useState(args.places)

  function handlePress() {
    setLoadedPlaces([...args.places, ...farPlaces])
  }

  return (
    <View>
      <Button label="Load places" onPress={handlePress} />
      {showStillMap({ ...args, places: loadedPlaces })}
    </View>
  )
}

async function loadWhileDragging(step: PlayStep) {
  const { canvas, args } = step
  const pin = await canvas.findByRole('button', { name: 'Farol Velho' })
  const surface = findMap(step)
  const { clientX, clientY } = readMiddle(surface)
  const pinAtStart = readMiddle(pin)

  function readWayOfPin() {
    return (
      readMiddle(canvas.getByRole('button', { name: 'Farol Velho' })).clientX -
      pinAtStart.clientX
    )
  }

  fireEvent.mouseDown(surface, { buttons: 1, clientX, clientY })
  await wait(BETWEEN_MOVES_MILLISECONDS)
  fireEvent.mouseMove(surface, { buttons: 1, clientX: clientX + 50, clientY })
  await expect(readWayOfPin()).toBeCloseTo(50, 0)

  fireEvent.click(canvas.getByRole('button', { name: 'Load places' }))
  await expect(readWayOfPin()).toBeCloseTo(50, 0)

  await wait(REST_MILLISECONDS)
  fireEvent.mouseUp(surface, { clientX: clientX + 50, clientY })
  await expect(readWayOfPin()).toBeCloseTo(50, 0)
  await expect(args.onViewChange).toHaveBeenCalledTimes(1)
}

export const NewPlacesLeaveADragAlone: Story = {
  args: { places: onePlace },
  render: AppThatLoadsPlaces,
  play: loadWhileDragging,
}

async function loadUnderRestingFinger(step: PlayStep) {
  const { canvas } = step

  await canvas.findByRole('button', { name: 'Farol Velho' })

  const surface = findMap(step)
  const { clientX, clientY } = readMiddle(surface)

  fireEvent.mouseDown(surface, { buttons: 1, clientX, clientY })
  fireEvent.click(canvas.getByRole('button', { name: 'Load places' }))
  await canvas.findByRole('button', { name: '3 places in view' })

  const pinAfterLoading = readMiddle(
    canvas.getByRole('button', { name: 'Farol Velho' }),
  )

  await wait(BETWEEN_MOVES_MILLISECONDS)
  fireEvent.mouseMove(surface, { buttons: 1, clientX: clientX + 20, clientY })

  const pinAfterMoving = readMiddle(
    canvas.getByRole('button', { name: 'Farol Velho' }),
  )

  await expect(pinAfterMoving.clientX - pinAfterLoading.clientX).toBeCloseTo(
    20,
    0,
  )
  fireEvent.mouseUp(surface, { clientX: clientX + 20, clientY })
}

export const RestingFingerGoesOnFromTheNewPlaces: Story = {
  args: { places: onePlace },
  render: AppThatLoadsPlaces,
  play: loadUnderRestingFinger,
}

async function goOnAfterFailure({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    await canvas.findByRole('button', { name: 'Go to my place' }),
  )
  await canvas.findAllByText('Your place could not be found')

  await userEvent.click(canvas.getByRole('button', { name: 'Zoom in' }))
  await expect(canvas.queryByText('Your place could not be found')).toBeNull()
}

export const MissingPlaceIsForgottenOnTheNextMove: Story = {
  args: { onFindMyPlace: askForLocation },
  play: goOnAfterFailure,
}

async function tellTheApp(step: PlayStep) {
  await step.canvas.findByRole('button', { name: '26 places in view' })
  await dragMap(findMap(step), 40, 40)
  await expect(step.args.onLiftedChange).toHaveBeenNthCalledWith(1, true)
  await expect(step.args.onLiftedChange).toHaveBeenLastCalledWith(false)
}

export const DragTellsTheAppToHoldItsPage: Story = {
  args: { onLiftedChange: fn() },
  play: tellTheApp,
}

const styles = StyleSheet.create({
  shortPage: {
    height: 300,
  },
})

function showOnScrollingPage(args: MapProps) {
  return <ScrollView style={styles.shortPage}>{showStillMap(args)}</ScrollView>
}

async function scrollWithOneFinger(step: PlayStep) {
  const { canvas, args } = step

  await canvas.findByRole('button', { name: '26 places in view' })

  const surface = findMap(step)
  const { clientX, clientY } = readMiddle(surface)

  await pinchMap(surface, [
    [{ clientX, clientY }],
    [{ clientX, clientY: clientY - 40 }],
    [{ clientX, clientY: clientY - 80 }],
  ])

  await expect(
    await canvas.findByText('Use two fingers to move the map'),
  ).toBeVisible()
  await expect(args.onViewChange).not.toHaveBeenCalled()
  await expect(args.onLiftedChange).not.toHaveBeenCalled()
}

export const OneFingerScrollsThePage: Story = {
  args: { onLiftedChange: fn() },
  render: showOnScrollingPage,
  play: scrollWithOneFinger,
}

async function pressBrowserKeys({ canvas, userEvent, args }: PlayStep) {
  await canvas.findByRole('button', { name: '26 places in view' })
  canvas.getByRole('application').focus()
  await userEvent.keyboard('{Control>}+{/Control}{Meta>}-{/Meta}')
  await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}')
  await expect(args.onViewChange).not.toHaveBeenCalled()
}

export const BrowserKeepsItsOwnKeys: Story = {
  play: pressBrowserKeys,
}

async function chooseFromTheList({ canvas, userEvent }: PlayStep) {
  const listButton = await canvas.findByRole('button', {
    name: '26 places in view',
  })

  await userEvent.click(listButton)
  await userEvent.click(canvas.getByText('Farol Velho'))
  await expect(listButton).toHaveFocus()
}

export const ClosedListGivesTheFocusBack: Story = {
  play: chooseFromTheList,
}

async function measureCredit({ canvas }: PlayStep) {
  const link = await canvas.findByRole('link', { name: copy.credit })

  await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
}

export const CreditIsEasyToPress: Story = {
  args: { tiles: exampleTiles },
  play: measureCredit,
}

export const Showcase: Story = {
  render: function showShowcase() {
    return <PlacesMapShowcase />
  },
}

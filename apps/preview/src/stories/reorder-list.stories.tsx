import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, waitFor, within } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { ReorderList } from 'touchmade/reorder-list'

import copy from '@/copy/reorder-list.json'
import { ReorderListPreview } from '@/pages/reorder-list-preview'
import { ReorderListShowcase } from '@/pages/reorder-list-showcase'

const meta = {
  title: 'Reorder list',
  component: ReorderListShowcase,
} satisfies Meta<typeof ReorderListShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

// The browser tells a row its height one frame after it is drawn.
function waitForHeights() {
  return new Promise(function waitTwoFrames(finish) {
    requestAnimationFrame(function waitForNextFrame() {
      requestAnimationFrame(finish)
    })
  })
}

function findHandle(canvas: Canvas, label: string) {
  return canvas.getByRole('button', {
    name: function startsWithLabel(name) {
      return name.startsWith(`${label}, `)
    },
  })
}

function readSpot(handle: HTMLElement, movedDown: number) {
  const frame = handle.getBoundingClientRect()
  const across = frame.left + frame.width / 2
  const down = frame.top + frame.height / 2 + movedDown

  return {
    clientX: across,
    clientY: down,
    pageX: across + window.scrollX,
    pageY: down + window.scrollY,
  }
}

async function dragHotelToTheEnd({ canvas, userEvent }: PlayStep) {
  await waitForHeights()
  await expect(canvas.getByText(copy.showcaseOneLate)).toBeVisible()

  const handle = findHandle(canvas, 'Harbour Hotel')
  const start = readSpot(handle, 0)
  const halfway = readSpot(handle, 80)
  const end = readSpot(handle, 400)

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: handle, coords: start },
    { target: handle, coords: halfway },
    { target: handle, coords: end },
  ])

  // The times follow the row while it is still in the air.
  await expect(canvas.getByText('08:00')).toBeVisible()

  await userEvent.pointer({
    keys: '[/MouseLeft]',
    target: handle,
    coords: end,
  })

  await expect(canvas.getByText(copy.showcaseOnTime)).toBeVisible()
  await expect(findHandle(canvas, 'Harbour Hotel')).toHaveAccessibleName(
    'Harbour Hotel, 5 of 5',
  )

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseAgain }),
  )
  await expect(canvas.getByText(copy.showcaseOneLate)).toBeVisible()
}

async function moveWithTheKeys({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  const handle = findHandle(canvas, 'Harbour Hotel')

  handle.focus()
  await userEvent.keyboard(' {ArrowDown}{ArrowDown}')
  await expect(canvas.getByText('Moved to 4 of 5')).toBeInTheDocument()

  await userEvent.keyboard('{Escape}')
  await expect(handle).toHaveAccessibleName('Harbour Hotel, 2 of 5')

  await userEvent.keyboard(' {ArrowUp}{ArrowDown}{ArrowDown}{ArrowDown} ')
  await expect(findHandle(canvas, 'Harbour Hotel')).toHaveAccessibleName(
    'Harbour Hotel, 5 of 5',
  )
  await expect(canvas.getByText(copy.showcaseOnTime)).toBeVisible()
  await expect(findHandle(canvas, 'Harbour Hotel')).toHaveFocus()
}

function showExamples() {
  return <ReorderListPreview />
}

async function quickPressMovesNothing({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  const flat = within(canvas.getByRole('list', { name: copy.rowLabel }))
  const light = findHandle(flat, 'Morning light')

  await userEvent.click(light)
  await expect(light).toHaveAccessibleName('Morning light, 1 of 4')
}

// The way for a hand that cannot drag: press the row, then press its new place.
async function moveWithPresses({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  await userEvent.click(findHandle(canvas, 'Castle'))
  await expect(canvas.getByText('Picked up Castle, 1 of 3')).toBeInTheDocument()
  // Only a row that is carried locks the page around the list.
  await expect(canvas.queryByText('Page is locked')).toBeNull()

  await userEvent.click(findHandle(canvas, 'Beach'))
  await expect(findHandle(canvas, 'Castle')).toHaveAccessibleName(
    'Castle, 3 of 3',
  )

  await userEvent.click(findHandle(canvas, 'Castle'))
  await userEvent.keyboard('{ArrowUp}')
  await userEvent.click(findHandle(canvas, 'Castle'))
  await expect(findHandle(canvas, 'Castle')).toHaveAccessibleName(
    'Castle, 2 of 3',
  )

  // It is down again, so the next press picks up another row.
  await userEvent.click(findHandle(canvas, 'Beach'))
  await expect(canvas.getByText('Picked up Beach, 3 of 3')).toBeInTheDocument()
}

// A slow hand that rests on a row and lets go has pressed it, not carried it.
async function heldRowWaitsForItsPlace({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  const flat = within(canvas.getByRole('list', { name: copy.rowLabel }))
  const light = findHandle(flat, 'Morning light')

  await userEvent.pointer({ keys: '[MouseLeft>]', target: light })
  await canvas.findByText('Picked up Morning light, 1 of 4')
  await userEvent.pointer({ keys: '[/MouseLeft]', target: light })

  await userEvent.click(findHandle(flat, 'A balcony'))
  await expect(findHandle(flat, 'Morning light')).toHaveAccessibleName(
    'Morning light, 4 of 4',
  )
}

function WholeRows() {
  const [isCarrying, setIsCarrying] = useState(false)

  return (
    <View>
      <ScrollView
        contentContainerStyle={styles.pageEdge}
        style={styles.smallPage}
        testID="page"
      >
        <ReorderList
          defaultItems={ROOMS}
          label={LONG_LIST}
          layout="row"
          onLiftedChange={setIsCarrying}
        />
      </ScrollView>
      <Text>{isCarrying && 'Page is locked'}</Text>
    </View>
  )
}

function showWholeRows() {
  return <WholeRows />
}

function showWholeRowsRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <WholeRows />
    </DirectionProvider>
  )
}

async function moveWholeRowWithPresses({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  await userEvent.click(findHandle(canvas, 'Hall'))
  await expect(canvas.getByText('Picked up Hall, 1 of 6')).toBeInTheDocument()
  await expect(canvas.queryByText('Page is locked')).toBeNull()

  // Its new place is further down than the page shows.
  const page = canvas.getByTestId('page')
  page.scrollTop = page.scrollHeight
  await userEvent.click(findHandle(canvas, 'Attic'))
  await expect(findHandle(canvas, 'Hall')).toHaveAccessibleName('Hall, 5 of 6')

  // The same row again puts it back where it is.
  await userEvent.click(findHandle(canvas, 'Hall'))
  await userEvent.click(findHandle(canvas, 'Hall'))
  await expect(canvas.getByText('Put down Hall, 5 of 6')).toBeInTheDocument()

  await userEvent.click(findHandle(canvas, 'Cellar'))
  await expect(canvas.getByText('Picked up Cellar, 6 of 6')).toBeInTheDocument()
}

interface FingerMove {
  across: number
  down: number
}

function swipe(row: HTMLElement, { across, down }: FingerMove) {
  const { pageX, pageY } = readSpot(row, 0)
  const finger = { identifier: 1, target: row }
  const start = new Touch({ ...finger, pageX, pageY, clientX: 0, clientY: 0 })
  const end = new Touch({
    ...finger,
    pageX: pageX + across,
    pageY: pageY + down,
    clientX: 0,
    clientY: 0,
  })

  fireEvent.touchStart(row, { touches: [start], changedTouches: [start] })
  fireEvent.touchMove(row, { touches: [end], changedTouches: [end] })
  fireEvent.touchEnd(row, { touches: [], changedTouches: [end] })
}

async function swipeLeavesRowsAlone({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  swipe(findHandle(canvas, 'Hall'), { across: 0, down: -60 })
  swipe(findHandle(canvas, 'Hall'), { across: 60, down: 0 })
  await expect(canvas.queryByText('Picked up Hall, 1 of 6')).toBeNull()

  await userEvent.click(findHandle(canvas, 'Hall'))

  // The page takes the finger as soon as it scrolls.
  const kitchen = findHandle(canvas, 'Kitchen')
  const { pageX, pageY } = readSpot(kitchen, 0)
  const finger = new Touch({ identifier: 1, target: kitchen, pageX, pageY })

  fireEvent.touchStart(kitchen, { touches: [finger], changedTouches: [finger] })
  fireEvent.touchCancel(kitchen, { touches: [], changedTouches: [finger] })
  swipe(kitchen, { across: 0, down: -60 })
  swipe(kitchen, { across: 60, down: 0 })
  await expect(kitchen).toHaveAccessibleName('Kitchen, 2 of 6')
  await expect(canvas.queryByText('Page is locked')).toBeNull()

  // The row still waits for its place.
  await userEvent.click(kitchen)
  await expect(findHandle(canvas, 'Hall')).toHaveAccessibleName('Hall, 2 of 6')
}

async function pressThenUseTheKeys({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  const hall = findHandle(canvas, 'Hall')

  await userEvent.click(hall)
  await userEvent.keyboard('{ArrowDown}{Escape}')
  await expect(hall).toHaveAccessibleName('Hall, 1 of 6')

  await userEvent.click(hall)
  findHandle(canvas, 'Study').focus()
  await userEvent.keyboard(' ')
  await expect(findHandle(canvas, 'Hall')).toHaveAccessibleName('Hall, 4 of 6')
}

// A screen reader presses with a click that no mouse and no finger made.
async function moveWithAScreenReader({ canvas }: PlayStep) {
  await waitForHeights()

  const screenReaderPress = { pointerType: '', detail: 0, bubbles: true }

  findHandle(canvas, 'Hall').dispatchEvent(
    new PointerEvent('click', screenReaderPress),
  )
  await canvas.findByText('Picked up Hall, 1 of 6')

  findHandle(canvas, 'Bath').dispatchEvent(
    new PointerEvent('click', screenReaderPress),
  )
  await canvas.findByText('Put down Hall, 3 of 6')
}

// A row that comes back to its place has been carried, so it is put down there.
async function carryThereAndBack({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  const castle = findHandle(canvas, 'Castle')
  const start = readSpot(castle, 0)
  const nextPlace = readSpot(castle, 60)

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: castle, coords: start },
    { target: castle, coords: nextPlace },
    { target: castle, coords: start },
    { keys: '[/MouseLeft]', target: castle, coords: start },
  ])
  await expect(canvas.getByText('Put down Castle, 1 of 3')).toBeInTheDocument()

  await userEvent.click(findHandle(canvas, 'Beach'))
  await expect(findHandle(canvas, 'Castle')).toHaveAccessibleName(
    'Castle, 1 of 3',
  )
}

async function dragWholeRow({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  const flat = within(canvas.getByRole('list', { name: copy.rowLabel }))
  const light = findHandle(flat, 'Morning light')
  const start = readSpot(light, 0)
  const nextPlace = readSpot(light, 60)

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: light, coords: start },
    { target: light, coords: nextPlace },
    { target: light, coords: nextPlace },
    { keys: '[/MouseLeft]', target: light, coords: nextPlace },
  ])

  await expect(findHandle(flat, 'Morning light')).toHaveAccessibleName(
    'Morning light, 2 of 4',
  )
}

async function fixedRowHasNoHandle({ canvas }: PlayStep) {
  await waitForHeights()

  const steps = within(canvas.getByRole('list', { name: copy.heightsLabel }))

  await expect(steps.getAllByRole('listitem')).toHaveLength(4)
  await expect(steps.getAllByRole('button')).toHaveLength(3)
}

const CHANGING_LIST = 'Places to see'
const LONG_LIST = 'Rooms to paint'

function ChangingList() {
  const [places, setPlaces] = useState([
    { id: 'castle', label: 'Castle' },
    { id: 'market', label: 'Market' },
    { id: 'beach', label: 'Beach' },
  ])

  const [isCarrying, setIsCarrying] = useState(false)

  function removeMarket() {
    setPlaces(
      places.filter(function isKept(place) {
        return place.id != 'market'
      }),
    )
  }

  function addLibrary() {
    setPlaces([{ id: 'library', label: 'Library' }, ...places])
  }

  return (
    <View>
      <ReorderList
        items={places}
        label={CHANGING_LIST}
        onItemsChange={setPlaces}
        onLiftedChange={setIsCarrying}
      />
      <Text>{isCarrying && 'Page is locked'}</Text>
      <Button onPress={removeMarket} title="Remove market" />
      <Button onPress={addLibrary} title="Add library" />
    </View>
  )
}

function showChangingList() {
  return <ChangingList />
}

async function removeTheCarriedRow({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  const market = findHandle(canvas, 'Market')

  await userEvent.pointer({
    keys: '[MouseLeft>]',
    target: market,
    coords: readSpot(market, 0),
  })
  await expect(canvas.getByText('Page is locked')).toBeVisible()

  canvas.getByRole('button', { name: 'Remove market' }).click()

  await waitFor(function pageIsFree() {
    expect(canvas.queryByText('Page is locked')).toBeNull()
  })
  await userEvent.pointer('[/MouseLeft]')
  await expect(findHandle(canvas, 'Beach')).toHaveAccessibleName(
    'Beach, 2 of 2',
  )
}

async function addARowWhileCarrying({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  const castle = findHandle(canvas, 'Castle')
  const start = readSpot(castle, 0)
  const end = readSpot(castle, 400)

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: castle, coords: start },
    { target: castle, coords: end },
  ])

  canvas.getByRole('button', { name: 'Add library' }).click()

  await canvas.findByText('Library')
  await waitForHeights()
  await waitForHeights()
  await userEvent.pointer({
    keys: '[/MouseLeft]',
    target: castle,
    coords: end,
  })

  await expect(findHandle(canvas, 'Castle')).toHaveAccessibleName(
    'Castle, 4 of 4',
  )
  await expect(findHandle(canvas, 'Library')).toHaveAccessibleName(
    'Library, 1 of 4',
  )
}

const ROOMS = ['Hall', 'Kitchen', 'Bath', 'Study', 'Attic', 'Cellar'].map(
  function describeRoom(label) {
    return { id: label, label }
  },
)

function showLongList() {
  return (
    <ScrollView style={styles.smallPage} testID="page">
      <ReorderList defaultItems={ROOMS} label={LONG_LIST} />
    </ScrollView>
  )
}

async function pageScrollsNearItsEdge({ canvas, userEvent }: PlayStep) {
  await waitForHeights()

  const page = canvas.getByTestId('page')
  const hall = findHandle(canvas, 'Hall')
  const start = readSpot(hall, 0)
  const lowerEdge = readSpot(hall, 160)

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: hall, coords: start },
    { target: hall, coords: lowerEdge },
  ])

  await waitFor(function isScrolledToTheEnd() {
    const furthest = page.scrollHeight - page.clientHeight

    expect(page.scrollTop).toBeGreaterThan(furthest - 2)
  })

  await userEvent.pointer({
    keys: '[/MouseLeft]',
    target: hall,
    coords: lowerEdge,
  })
  await expect(findHandle(canvas, 'Hall')).toHaveAccessibleName('Hall, 6 of 6')
}

const styles = StyleSheet.create({
  smallPage: {
    height: 200,
  },
  pageEdge: {
    padding: 6,
  },
})

export const CarriedRowRemoved: Story = {
  render: showChangingList,
  play: removeTheCarriedRow,
}

export const RowAddedWhileCarrying: Story = {
  render: showChangingList,
  play: addARowWhileCarrying,
}

export const PageScrollsNearItsEdge: Story = {
  render: showLongList,
  play: pageScrollsNearItsEdge,
}

export const MovedWithPresses: Story = {
  render: showChangingList,
  play: moveWithPresses,
}

export const DragToTheEnd: Story = { play: dragHotelToTheEnd }

export const MoveWithTheKeys: Story = { play: moveWithTheKeys }

export const QuickPress: Story = {
  render: showExamples,
  play: quickPressMovesNothing,
}

export const CarriedThereAndBack: Story = {
  render: showChangingList,
  play: carryThereAndBack,
}

export const HeldRowLetGo: Story = {
  render: showExamples,
  play: heldRowWaitsForItsPlace,
}

export const WholeRowMovedWithPresses: Story = {
  render: showWholeRows,
  play: moveWholeRowWithPresses,
}

export const WholeRowRightToLeft: Story = {
  render: showWholeRowsRightToLeft,
  play: moveWholeRowWithPresses,
}

export const WholeRowSwipedOver: Story = {
  render: showWholeRows,
  play: swipeLeavesRowsAlone,
}

export const WholeRowPressedThenKeys: Story = {
  render: showWholeRows,
  play: pressThenUseTheKeys,
}

export const WholeRowWithAScreenReader: Story = {
  render: showWholeRows,
  play: moveWithAScreenReader,
}

export const WholeRow: Story = { render: showExamples, play: dragWholeRow }

export const FixedRow: Story = {
  render: showExamples,
  play: fixedRowHasNoHandle,
}

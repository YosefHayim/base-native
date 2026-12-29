import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import {
  DropToAdd,
  type DropToAddItem,
  type NewItemPlace,
} from 'touchmade/drop-to-add'

import copy from '@/copy/drop-to-add.json'
import { DropToAddPreview } from '@/pages/drop-to-add-preview'
import { DropToAddShowcase } from '@/pages/drop-to-add-showcase'
import { waitMilliseconds } from '@/stories/drag'

const meta = {
  title: 'Drop to add',
  component: DropToAddShowcase,
} satisfies Meta<typeof DropToAddShowcase>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const calmDesign = createDesign({ motion: { speed: 'off' } })

const groceries: readonly DropToAddItem[] = [
  { id: 'bread', label: 'Bread' },
  { id: 'pears', label: 'Pears' },
  { id: 'oil', label: 'Oil' },
]

function createMilk({ items }: NewItemPlace<DropToAddItem>): DropToAddItem {
  return { id: `milk-${items.length}`, label: 'Milk' }
}

function showGroceries() {
  return (
    <View style={looks.list}>
      <DropToAdd
        createItem={createMilk}
        defaultItems={groceries}
        label="Groceries"
      />
    </View>
  )
}

function showCalmGroceries() {
  return <DesignProvider design={calmDesign}>{showGroceries()}</DesignProvider>
}

function showExamples() {
  return <DropToAddPreview />
}

function readRows(canvas: PlayStep['canvas']) {
  return canvas.getAllByRole('listitem').map(function readWords(row) {
    return row.textContent
  })
}

// The list knows where its rows stand one frame after they are drawn.
function waitForNextFrame() {
  return new Promise(function waitForFrame(continueStory) {
    requestAnimationFrame(function measureRows() {
      requestAnimationFrame(continueStory)
    })
  })
}

async function carryPlusTo(canvas: PlayStep['canvas'], target: Element) {
  const plus = canvas.getByRole('button', { name: 'Add a row' })
  const from = plus.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  const start = {
    buttons: 1,
    clientX: from.left + from.width / 2,
    clientY: from.top + from.height / 2,
  }
  const end = {
    buttons: 1,
    clientX: to.left + to.width / 2,
    clientY: to.top + to.height / 2,
  }

  fireEvent.mouseDown(plus, start)
  fireEvent.mouseMove(plus, { ...end, clientY: end.clientY + 20 })
  // React Native ignores a second move within the same millisecond.
  await waitMilliseconds(16)
  fireEvent.mouseMove(plus, end)
  await waitMilliseconds(16)
  fireEvent.mouseUp(plus, end)
}

async function dropBetweenRows({ canvas }: PlayStep) {
  await waitFor(function hasRows() {
    expect(readRows(canvas)).toEqual(['Bread', 'Pears', 'Oil'])
  })

  await waitForNextFrame()
  await carryPlusTo(canvas, canvas.getByText('Pears'))

  await waitFor(function hasLanded() {
    expect(readRows(canvas)).toEqual(['Bread', 'Milk', 'Pears', 'Oil'])
  })
}

async function putPlusBack({ canvas }: PlayStep) {
  const plus = canvas.getByRole('button', { name: 'Add a row' })

  const restingTop = plus.getBoundingClientRect().top

  fireEvent.mouseDown(plus, { buttons: 1, clientX: 300, clientY: 300 })
  fireEvent.mouseMove(plus, { buttons: 1, clientX: 300, clientY: 280 })
  await waitMilliseconds(16)
  fireEvent.mouseMove(plus, { buttons: 1, clientX: 300, clientY: 296 })
  await waitMilliseconds(16)
  fireEvent.mouseUp(plus, { clientX: 300, clientY: 296 })

  await waitFor(function restsAgain() {
    expect(plus.getBoundingClientRect().top).toBeCloseTo(restingTop, 0)
  })
  await expect(readRows(canvas)).toEqual(['Bread', 'Pears', 'Oil'])
}

async function addWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'Add a row' }).focus()
  await userEvent.keyboard('{Enter}')
  await expect(await canvas.findByText('Place 4 of 4')).toBeInTheDocument()

  await userEvent.keyboard('{ArrowUp}{ArrowUp}')
  await expect(await canvas.findByText('Place 2 of 4')).toBeInTheDocument()
  await userEvent.keyboard('{Enter}')

  await waitFor(function hasLanded() {
    expect(readRows(canvas)).toEqual(['Bread', 'Milk', 'Pears', 'Oil'])
  })
}

async function changeMind({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'Add a row' }).focus()
  await userEvent.keyboard('{Enter}{ArrowUp}')
  await canvas.findByText('Place 3 of 4')
  await userEvent.keyboard('{Escape}')

  await waitFor(function isCalledOff() {
    expect(canvas.queryByText('Place 3 of 4')).toBeNull()
  })
  await expect(readRows(canvas)).toEqual(['Bread', 'Pears', 'Oil'])
}

// For a hand that cannot drag: one press on the plus, one on a row.
async function addWithTwoPresses({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Add a row' }))
  await canvas.findByText('Place 4 of 4')
  await userEvent.click(canvas.getByText('Bread'))

  await waitFor(function hasLanded() {
    expect(readRows(canvas)).toEqual(['Milk', 'Bread', 'Pears', 'Oil'])
  })
}

async function addToEmptyList({ canvas, userEvent }: PlayStep) {
  const chores = canvas.getByRole('list', { name: copy.emptyListLabel })
  const plus = chores.parentElement?.querySelector<HTMLElement>('[role=button]')

  if (plus == null) {
    throw new Error('The plus of the empty list is missing.')
  }

  plus.focus()
  await userEvent.keyboard('{Enter}{Enter}')

  await waitFor(function hasFirstRow() {
    expect(chores.querySelectorAll('[role=listitem]')).toHaveLength(1)
  })
}

const looks = StyleSheet.create({
  list: { width: 320, padding: 24 },
})

export const Showcase: Story = {}

export const DroppedBetweenRows: Story = {
  render: showGroceries,
  play: dropBetweenRows,
}

export const PutBack: Story = { render: showGroceries, play: putPlusBack }

export const WithTheKeyboard: Story = {
  render: showGroceries,
  play: addWithTheKeyboard,
}

export const WithoutMotion: Story = {
  render: showCalmGroceries,
  play: addWithTheKeyboard,
}

export const ChangedMind: Story = { render: showGroceries, play: changeMind }

export const WithTwoPresses: Story = {
  render: showGroceries,
  play: addWithTwoPresses,
}

export const FirstRow: Story = { render: showExamples, play: addToEmptyList }

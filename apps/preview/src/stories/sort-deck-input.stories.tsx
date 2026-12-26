import type { Meta, StoryObj } from '@storybook/react-native'
import { SortDeck } from 'base-native/sort-deck'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent } from 'storybook/test'

const taxi = { id: 'taxi', label: 'Taxi', content: <Text>Taxi card</Text> }
const hotel = { id: 'hotel', label: 'Hotel', content: <Text>Hotel card</Text> }
const train = { id: 'train', label: 'Train', content: <Text>Train card</Text> }

const EXPENSES = [taxi, hotel, train]
const TWO_SIDES = { left: 'Reject', right: 'Approve' }
const THREE_SIDES = { left: 'Reject', up: 'Ask the team', right: 'Approve' }

interface ExpensesProps {
  sides?: typeof TWO_SIDES
}

function Expenses({ sides = TWO_SIDES }: ExpensesProps) {
  const [decided, setDecided] = useState<string[]>([])

  function remember(id: string) {
    setDecided(function addDecided(earlier) {
      return [...earlier, id]
    })
  }

  return (
    <View>
      <SortDeck items={EXPENSES} onDecide={remember} sides={sides} />

      <Text>{`Decided: ${decided.join(' ')}`}</Text>
    </View>
  )
}

const meta = {
  title: 'Sort deck/Fingers and keys',
  component: Expenses,
} satisfies Meta<typeof Expenses>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function waitTwoFrames() {
  return new Promise(function afterTwoFrames(resolve) {
    requestAnimationFrame(function afterOneFrame() {
      requestAnimationFrame(resolve)
    })
  })
}

// A busy phone hands over two waiting presses before it draws the first one.
async function pressTwiceBeforeTheDeckIsDrawn({ canvas }: PlayStep) {
  const approve = canvas.getByRole('button', { name: 'Approve' })

  approve.click()
  approve.click()
  await waitTwoFrames()

  await expect(canvas.getByText('Decided: taxi')).toBeVisible()

  approve.click()

  await expect(await canvas.findByText('Decided: taxi hotel')).toBeVisible()
}

async function touchWithTwoFingers({ canvas }: PlayStep) {
  await waitTwoFrames()

  const card = canvas.getByText('Taxi card')
  const place = card.getBoundingClientRect()

  function touchAt(identifier: number, distance: number) {
    const clientX = place.left + 4 + distance
    const clientY = place.top + 4

    return new Touch({
      identifier,
      target: card,
      clientX,
      clientY,
      pageX: clientX,
      pageY: clientY,
    })
  }

  const first = touchAt(0, 0)
  const second = touchAt(1, 400)

  await fireEvent.touchStart(card, {
    changedTouches: [first],
    touches: [first],
  })
  await fireEvent.touchStart(card, {
    changedTouches: [second],
    touches: [first, second],
  })
  await fireEvent.touchMove(card, {
    changedTouches: [second],
    touches: [first, second],
  })
  await fireEvent.touchEnd(card, {
    changedTouches: [first],
    touches: [second],
  })
  await fireEvent.touchEnd(card, { changedTouches: [second], touches: [] })
  await waitTwoFrames()

  await expect(canvas.getByText('3 left')).toBeVisible()
}

async function goBackInTheBrowser({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('group').focus()

  await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}')
  await userEvent.keyboard('{Meta>}{ArrowLeft}{/Meta}')

  await expect(canvas.getByText('3 left')).toBeVisible()
}

async function scrollWithTheArrows({ canvas }: PlayStep) {
  const deck = canvas.getByRole('group')
  const isLeftToThePage = fireEvent.keyDown(deck, { key: 'ArrowUp' })

  await expect(isLeftToThePage).toBe(true)
  await expect(canvas.getByText('3 left')).toBeVisible()
}

function showInHebrew() {
  return (
    <View dir="rtl">
      <Expenses />
    </View>
  )
}

// A card on its way to the left leaves its right end in sight.
async function readWordsFromRightToLeft({ canvas }: PlayStep) {
  await waitTwoFrames()

  const stage = canvas.getByRole('group').getBoundingClientRect()
  const middle = stage.left + stage.width / 2
  const topCard = canvas.getByText('Taxi card').parentElement
  const [reject] = canvas.getAllByText('Reject')
  const [approve] = canvas.getAllByText('Approve')

  await expect(topCard).toContainElement(reject ?? null)
  await expect(reject?.getBoundingClientRect().left).toBeGreaterThan(middle)
  await expect(approve?.getBoundingClientRect().right).toBeLessThan(middle)
}

function showInANarrowPlace() {
  return (
    <View style={looks.narrow}>
      <Expenses sides={THREE_SIDES} />
    </View>
  )
}

async function keepButtonsInside({ canvas }: PlayStep) {
  const stage = canvas.getByRole('group').getBoundingClientRect()

  for (const name of Object.values(THREE_SIDES)) {
    const button = canvas.getByRole('button', { name })
    const place = button.getBoundingClientRect()

    await expect(place.left).toBeGreaterThanOrEqual(stage.left)
    await expect(place.right).toBeLessThanOrEqual(stage.right)
  }
}

function showTurnedOff() {
  return (
    <SortDeck
      defaultValue={[{ id: 'taxi', side: 'left' }]}
      disabled
      items={EXPENSES}
      sides={TWO_SIDES}
    />
  )
}

async function decideWhatIsOff({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('group').focus()
  await userEvent.keyboard('{ArrowRight}{Backspace}')

  await expect(canvas.getByText('2 left')).toBeVisible()
  await expect(canvas.getByRole('button', { name: 'Approve' })).toBeDisabled()
}

export const TurnedOffDecidesNothing: Story = {
  render: showTurnedOff,
  play: decideWhatIsOff,
}

export const OneCardIsDecidedOnce: Story = {
  play: pressTwiceBeforeTheDeckIsDrawn,
}

export const ASecondFingerDecidesNothing: Story = {
  play: touchWithTwoFingers,
}

export const BrowserShortcutsDecideNothing: Story = {
  play: goBackInTheBrowser,
}

export const ArrowUpScrollsWhenUpHasNoMeaning: Story = {
  play: scrollWithTheArrows,
}

export const WordsStayInSightFromRightToLeft: Story = {
  render: showInHebrew,
  play: readWordsFromRightToLeft,
}

export const ButtonsStayInsideANarrowPlace: Story = {
  render: showInANarrowPlace,
  play: keepButtonsInside,
}

const looks = StyleSheet.create({
  narrow: {
    width: 218,
  },
})

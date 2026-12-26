import type { Meta, StoryObj } from '@storybook/react-native'
import { SortDeck } from 'base-native/sort-deck'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect, fireEvent } from 'storybook/test'

const taxi = { id: 'taxi', label: 'Taxi', content: <Text>Taxi card</Text> }
const hotel = { id: 'hotel', label: 'Hotel', content: <Text>Hotel card</Text> }
const train = { id: 'train', label: 'Train', content: <Text>Train card</Text> }

// An app that changes its cards while a finger may be down.
function ChangingDeck() {
  const [cards, setCards] = useState([taxi, hotel])
  const [decided, setDecided] = useState<string[]>([])

  function addOnTop() {
    setCards([train, taxi, hotel])
  }

  function removeTop() {
    setCards([hotel])
  }

  function replaceAll() {
    setCards([train])
  }

  function remember(id: string) {
    setDecided(function addDecided(earlier) {
      return [...earlier, id]
    })
  }

  return (
    <View>
      <Pressable accessibilityRole="button" onPress={addOnTop}>
        <Text>Add on top</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={removeTop}>
        <Text>Remove top</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={replaceAll}>
        <Text>Replace all</Text>
      </Pressable>

      <SortDeck
        items={cards}
        onDecide={remember}
        sides={{ left: 'Reject', right: 'Approve' }}
      />

      <Text>{`Decided: ${decided.join(' ')}`}</Text>
    </View>
  )
}

const meta = {
  title: 'Sort deck/Changing cards',
  component: ChangingDeck,
} satisfies Meta<typeof ChangingDeck>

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

async function throwWhileCardsChange(
  { canvas, userEvent }: PlayStep,
  change: string,
) {
  await waitTwoFrames()

  const card = canvas.getByText('Taxi card')
  const place = card.getBoundingClientRect()
  const start = { clientX: place.left + 4, clientY: place.top + 4 }
  const end = { clientX: start.clientX + 500, clientY: start.clientY }

  await fireEvent.mouseDown(card, { button: 0, ...start })
  await fireEvent.mouseMove(card, { buttons: 1, ...start })
  await fireEvent.click(canvas.getByRole('button', { name: change }))
  await waitTwoFrames()
  await fireEvent.mouseMove(card, { buttons: 1, ...end })
  await fireEvent.mouseUp(card, end)
  await waitTwoFrames()

  await expect(canvas.getByText('Decided:')).toBeInTheDocument()
  await userEvent.click(canvas.getByRole('button', { name: 'Approve' }))
}

export const NewTopCardIsNotDecidedByAnOldThrow: Story = {
  play: async function addDuringThrow(step) {
    await throwWhileCardsChange(step, 'Add on top')
    await expect(step.canvas.getByText('Decided: train')).toBeVisible()
  },
}

export const RemovedCardDecidesNothing: Story = {
  play: async function removeDuringThrow(step) {
    await throwWhileCardsChange(step, 'Remove top')
    await expect(step.canvas.getByText('Decided: hotel')).toBeVisible()
  },
}

export const ReplacedCardsAreNotDecided: Story = {
  play: async function replaceDuringThrow(step) {
    await throwWhileCardsChange(step, 'Replace all')
    await expect(step.canvas.getByText('Decided: train')).toBeVisible()
  },
}

export const DoublePressDecidesTwoCardsInOrder: Story = {
  play: async function pressTwice({ canvas, userEvent }) {
    await userEvent.dblClick(canvas.getByRole('button', { name: 'Approve' }))

    await expect(canvas.getByText('Decided: taxi hotel')).toBeVisible()
  },
}

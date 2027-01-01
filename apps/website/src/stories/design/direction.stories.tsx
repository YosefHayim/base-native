import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { Text } from 'touchmade/text'

import { DirectionExamples } from '@/examples/design/direction-examples'

const meta = {
  title: 'Direction',
  component: DirectionExamples,
} satisfies Meta<typeof DirectionExamples>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

const ENGLISH = 'Kiln Street, open today.'
const HEBREW = 'הסטודיו פתוח היום.'
const AMOUNT = '$1,240'
const IN_THE_MIDDLE = 'Kiln Street'
const PHONE_HEIGHT = 480

const styles = StyleSheet.create({
  page: {
    width: 320,
  },
  middle: {
    textAlign: 'center',
  },
  phone: {
    height: PHONE_HEIGHT,
  },
  fill: {
    flex: 1,
  },
})

function TextsFromTheRight() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <View style={styles.page}>
        <Text>{ENGLISH}</Text>
        <Text>{HEBREW}</Text>
        <Text>{AMOUNT}</Text>
        <Text style={styles.middle}>{IN_THE_MIDDLE}</Text>
      </View>
    </DirectionProvider>
  )
}

// The room on both sides of the words, inside the box of their text.
function measureRoom(text: HTMLElement) {
  const words = document.createRange()

  words.selectNodeContents(text)

  const box = text.getBoundingClientRect()
  const wordsPlace = words.getBoundingClientRect()

  return {
    left: Math.round(wordsPlace.left - box.left),
    right: Math.round(box.right - wordsPlace.right),
  }
}

function measureLetter(text: HTMLElement, place: number) {
  const letter = document.createRange()
  const [words] = text.childNodes

  if (words == null) {
    throw new Error('This text has no words')
  }

  letter.setStart(words, place)
  letter.setEnd(words, place + 1)

  return letter.getBoundingClientRect()
}

const standsOnTheRight: Story['play'] = async function standsOnTheRight({
  canvas,
}) {
  for (const words of [ENGLISH, HEBREW, AMOUNT]) {
    const room = measureRoom(canvas.getByText(words))

    await expect(room.right).toBe(0)
    await expect(room.left).toBeGreaterThan(0)
  }

  const middleRoom = measureRoom(canvas.getByText(IN_THE_MIDDLE))

  await expect(middleRoom.left).toBeGreaterThan(0)
  await expect(
    Math.abs(middleRoom.left - middleRoom.right),
  ).toBeLessThanOrEqual(1)

  const english = canvas.getByText(ENGLISH)
  const firstLetter = measureLetter(english, 0)
  const fullStop = measureLetter(english, ENGLISH.length - 1)

  await expect(fullStop.left).toBeGreaterThan(firstLetter.left)
}

function PageFromTheRight() {
  return (
    <View style={styles.phone}>
      <DirectionProvider direction="rtl" entrance="none" style={styles.fill}>
        <View style={styles.fill} testID="page" />
      </DirectionProvider>
    </View>
  )
}

const fillsThePhone: Story['play'] = async function fillsThePhone({ canvas }) {
  const page = canvas.getByTestId('page').getBoundingClientRect()

  await expect(page.height).toBe(PHONE_HEIGHT)
}

export const WholePageFromTheRight: Story = {
  play: fillsThePhone,
  render: PageFromTheRight,
}

export const TextFromTheRight: Story = {
  play: standsOnTheRight,
  render: TextsFromTheRight,
}

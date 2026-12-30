import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { BubbleChoice } from 'touchmade/bubble-choice'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/bubble-choice.json'
import { BubbleChoiceExamples } from '@/examples/choices/bubble-choice-examples'
import { BubbleChoiceShowcase } from '@/examples/choices/bubble-choice-showcase'

const meta = {
  title: 'Bubble choice',
  component: BubbleChoiceExamples,
} satisfies Meta<typeof BubbleChoiceExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const hebrewChoices = [
  { value: 'food', label: 'אוכל רחוב' },
  { value: 'sea', label: 'ים' },
  { value: 'museums', label: 'מוזיאונים' },
  { value: 'walks', label: 'טיולים ארוכים' },
  { value: 'music', label: 'מוזיקה חיה' },
  { value: 'wine', label: 'יין' },
  { value: 'architecture', label: 'אדריכלות' },
]
const pickedHebrewChoices = ['sea', 'museums']

function listOverlaps(bubbles: readonly HTMLElement[]) {
  const circles = bubbles.map(function readCircle(bubble) {
    const { left, top, width } = bubble.getBoundingClientRect()

    return { x: left + width / 2, y: top + width / 2, radius: width / 2 }
  })

  return circles.flatMap(function compareWithRest(circle, place) {
    return circles.slice(place + 1).filter(function overlaps(other) {
      const distance = Math.hypot(other.x - circle.x, other.y - circle.y)

      return distance < circle.radius + other.radius
    })
  })
}

export const Preview: Story = {}

export const PickUpToTheLimit: Story = {
  render: function showShowcase() {
    return <BubbleChoiceShowcase />
  },
  play: async function reachLimit({ canvasElement }: PlayStep) {
    const page = within(canvasElement)
    const wine = page.getByRole('checkbox', { name: 'Wine' })
    const widthBefore = wine.getBoundingClientRect().width

    await userEvent.click(wine)
    await expect(wine).toBeChecked()
    await waitFor(function seesGrownBubble() {
      expect(wine.getBoundingClientRect().width).toBeGreaterThan(
        widthBefore * 1.15,
      )
    })
    expect(listOverlaps(page.getAllByRole('checkbox'))).toEqual([])

    await userEvent.click(page.getByRole('checkbox', { name: 'Markets' }))
    await expect(
      page.getByRole('checkbox', { name: 'Markets' }),
    ).not.toBeChecked()
    await expect(page.getAllByText('3 at most')[0]).toBeVisible()
  },
}

export const Keyboard: Story = {
  render: function showChoice() {
    return (
      <BubbleChoice
        choices={copy.topics}
        entrance="none"
        label={copy.manyLabel}
      />
    )
  },
  play: async function pickWithKeys({ canvasElement }: PlayStep) {
    const page = within(canvasElement)

    await userEvent.tab()

    const firstBubble = page.getByRole('checkbox', { name: 'Design' })

    await expect(firstBubble).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect(firstBubble).toBeChecked()
    await userEvent.keyboard('{Enter}')
    await expect(firstBubble).not.toBeChecked()
  },
}

export const RightToLeft: Story = {
  render: function showRightToLeft() {
    return (
      <DirectionProvider direction="rtl">
        <View style={styles.phone}>
          <BubbleChoice
            choices={hebrewChoices}
            defaultValue={pickedHebrewChoices}
            entrance="none"
            label="מה אוהבים"
            limit={3}
          />
        </View>
      </DirectionProvider>
    )
  },
  play: async function startsAtTheRight({ canvasElement }: PlayStep) {
    const page = within(canvasElement)
    const first = page.getByRole('checkbox', { name: 'אוכל רחוב' })
    const second = page.getByRole('checkbox', { name: 'ים' })

    await waitFor(function seesOrder() {
      expect(first.getBoundingClientRect().left).toBeGreaterThan(
        second.getBoundingClientRect().left,
      )
    })
  },
}

const styles = StyleSheet.create({
  phone: {
    width: 340,
  },
})

import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { DeepCarousel } from 'touchmade/deep-carousel'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/deep-carousel.json'
import { DeepCarouselExamples } from '@/examples/layout/deep-carousel-examples'
import { drawRooms } from '@/examples/layout/deep-carousel-rooms'
import { dragSlowly } from '@/stories/steps/drag'

const meta = {
  title: 'Deep carousel',
  component: DeepCarouselExamples,
} satisfies Meta<typeof DeepCarouselExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function showRooms() {
  return (
    <View style={styles.phone}>
      <DeepCarousel entrance="none" label={copy.showcaseLabel}>
        {drawRooms()}
      </DeepCarousel>
    </View>
  )
}

export const Preview: Story = {}

export const Buttons: Story = {
  render: showRooms,
  play: async function turnWithButtons({ canvasElement }: PlayStep) {
    const page = within(canvasElement)
    const previous = page.getByRole('button', { name: 'Previous card' })

    await expect(previous).toHaveAttribute('aria-disabled', 'true')
    await expect(
      page.getByRole('group', { name: 'Attic room' }),
    ).toBeInTheDocument()

    await userEvent.click(page.getByRole('button', { name: 'Next card' }))

    await expect(page.getByText('2 of 5')).toBeVisible()
    await expect(
      page.getByRole('group', { name: 'Garden room' }),
    ).toBeInTheDocument()
    // Only the card in front is there for a screen reader.
    await expect(page.queryByRole('group', { name: 'Attic room' })).toBeNull()
  },
}

export const Keyboard: Story = {
  render: showRooms,
  play: async function turnWithKeys({ canvasElement }: PlayStep) {
    const page = within(canvasElement)

    page.getByRole('button', { name: 'Next card' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(page.getByText('2 of 5')).toBeVisible()

    await userEvent.keyboard('{End}{ArrowRight}')
    await expect(page.getByText('5 of 5')).toBeVisible()

    // The button at the end keeps the focus, so the keys go on.
    await userEvent.keyboard('{ArrowLeft}')
    await expect(page.getByText('4 of 5')).toBeVisible()
  },
}

export const Swipe: Story = {
  render: showRooms,
  play: async function swipeToNext({ canvasElement }: PlayStep) {
    const page = within(canvasElement)

    await dragSlowly(page.getByText('Attic room'), -120)
    await waitFor(function seesNextCard() {
      expect(page.getByText('2 of 5')).toBeVisible()
    })
  },
}

export const RightToLeft: Story = {
  render: function showRightToLeft() {
    return (
      <DirectionProvider direction="rtl">
        <View style={styles.phone}>
          <DeepCarousel
            defaultValue={1}
            entrance="none"
            label={copy.showcaseLabel}
          >
            {drawRooms()}
          </DeepCarousel>
        </View>
      </DirectionProvider>
    )
  },
  play: async function turnsToTheLeft({ canvasElement }: PlayStep) {
    const page = within(canvasElement)

    page.getByRole('button', { name: 'Next card' }).focus()
    await userEvent.keyboard('{ArrowLeft}')
    await expect(page.getByText('3 of 5')).toBeVisible()
  },
}

function findTurnedCards(canvasElement: HTMLElement) {
  const parts = Array.from(canvasElement.querySelectorAll('div'))

  return parts.filter(function isTurned(part) {
    return part.style.transform.includes('rotateY')
  })
}

// A browser lays turned cards over each other. An iPhone lets them cut through
// each other, unless each one is alone in a flat layer.
export const EveryCardHasALayerOfItsOwn: Story = {
  render: showRooms,
  async play({ canvasElement }) {
    const turnedCards = findTurnedCards(canvasElement)

    await expect(turnedCards.length).toBeGreaterThan(2)

    for (const card of turnedCards) {
      await expect(card.parentElement?.children).toHaveLength(1)
    }
  },
}

const styles = StyleSheet.create({
  phone: {
    width: 342,
  },
})

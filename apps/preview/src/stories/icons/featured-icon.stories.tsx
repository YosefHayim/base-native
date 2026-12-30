import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect } from 'storybook/test'
import { FeaturedIcon } from 'touchmade/featured-icon'

import { FeaturedIconExamples } from '@/examples/icons/featured-icon-examples'

const meta = {
  title: 'Featured icon',
  component: FeaturedIconExamples,
} satisfies Meta<typeof FeaturedIconExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

export const Default: Story = {}

function showPlacedPlates() {
  return (
    <View style={styles.card} testID="card">
      <FeaturedIcon entrance="none" style={styles.inTheCorner}>
        <View testID="in the corner" />
      </FeaturedIcon>

      <FeaturedIcon entrance="none" style={styles.inTheMiddle}>
        <View testID="in the middle" />
      </FeaturedIcon>
    </View>
  )
}

// The signs are nothing but a point in the middle of their plates.
async function placesThePlates({ canvas }: PlayStep) {
  const card = canvas.getByTestId('card').getBoundingClientRect()
  const corner = canvas.getByTestId('in the corner').getBoundingClientRect()
  const middle = canvas.getByTestId('in the middle').getBoundingClientRect()

  await expect(card.right - corner.left).toBeCloseTo(20, 0)
  await expect(card.bottom - corner.top).toBeCloseTo(20, 0)
  await expect(middle.left - card.left).toBeCloseTo(100, 0)
}

export const StylePlacesThePlate: Story = {
  render: showPlacedPlates,
  play: placesThePlates,
}

const styles = StyleSheet.create({
  card: {
    width: 200,
    height: 120,
  },
  inTheCorner: {
    position: 'absolute',
    end: 0,
    bottom: 0,
  },
  inTheMiddle: {
    marginHorizontal: 'auto',
  },
})

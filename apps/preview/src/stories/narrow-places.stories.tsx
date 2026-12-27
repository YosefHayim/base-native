import type { Meta, StoryObj } from '@storybook/react-native'
import { ActivityGauge } from 'base-native/activity-gauge'
import { Countdown } from 'base-native/countdown'
import { PageHeader } from 'base-native/page-header'
import { StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'

const PLACE_WIDTH = 200
const IN_TWO_DAYS = Date.now() + 2 * 24 * 60 * 60 * 1000

const meta = {
  title: 'Narrow places',
  component: NarrowPlace,
} satisfies Meta<typeof NarrowPlace>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// As narrow as a card on the smallest phones.
function NarrowPlace() {
  return (
    <View style={looks.place}>
      <ActivityGauge
        description="minutes"
        entrance="none"
        rings={[{ label: 'Walk', amount: 20, maximum: 40 }]}
        title="20"
      />
      <Countdown endsAt={IN_TWO_DAYS} entrance="none" />
      <PageHeader
        crumbs={[]}
        description="Fit-out, one of three tasks done"
        entrance="none"
        layout="simple"
        picture={null}
        primaryLabel="Mark complete"
        secondaryLabel="Show open tasks"
        title="Library"
      />
      <Text>End of the place</Text>
    </View>
  )
}

async function staysInside({ canvas }: PlayStep) {
  const place = (await canvas.findByText('End of the place')).parentElement
  const placeEdge = place?.getBoundingClientRect().right

  const drawing = place?.querySelector('svg')
  const seconds = canvas.getByText('Seconds')
  const headerButton = canvas.getByRole('button', { name: 'Mark complete' })

  for (const part of [drawing, seconds, headerButton]) {
    await expect(part?.getBoundingClientRect().right).toBeLessThanOrEqual(
      Number(placeEdge),
    )
  }
}

const looks = StyleSheet.create({
  place: {
    width: PLACE_WIDTH,
    gap: 16,
  },
})

export const NothingSticksOut: Story = { play: staysInside }

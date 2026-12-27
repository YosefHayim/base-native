import type { Meta, StoryObj } from '@storybook/react-native'
import { ActivityGauge } from 'base-native/activity-gauge'
import { Countdown } from 'base-native/countdown'
import { PageHeader } from 'base-native/page-header'
import {
  PaginationButtonGroup,
  PaginationMinimal,
  PaginationNumbered,
} from 'base-native/pagination'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fn } from 'storybook/test'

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
  // What a window 320 wide leaves for a sample.
  phoneStage: {
    width: 280,
    gap: 16,
  },
})

function PagesOnAPhone() {
  return (
    <View style={looks.phoneStage} testID="stage">
      <PaginationNumbered
        currentLabel="1"
        framed={false}
        nextLabel=""
        onPageChange={fn()}
        pageLabels={['1', '2', '3', '4', '5', '10']}
        previousLabel=""
        showBreak={true}
      />
      <PaginationMinimal
        align="center"
        caption="Page 1 of 10"
        framed={false}
        nextLabel="Next"
        previousLabel="Previous"
      />
      <PaginationButtonGroup
        align="center"
        currentLabel="1"
        nextLabel="Newer"
        pageLabels={['1', '2', '3']}
        previousLabel="Previous"
      />
    </View>
  )
}

async function keepsPagesInside({ canvas }: PlayStep) {
  const stage = canvas.getByTestId('stage').getBoundingClientRect()
  const pageControls = [
    ...canvas.getAllByRole('link'),
    ...canvas.getAllByRole('button'),
  ]

  for (const control of pageControls) {
    const { left, right } = control.getBoundingClientRect()

    await expect(left).toBeGreaterThanOrEqual(stage.left)
    await expect(right).toBeLessThanOrEqual(stage.right)
  }

  const firstPage = canvas.getAllByText('1')[0]
  const lastPage = canvas.getByText('10')

  await expect(lastPage.getBoundingClientRect().top).toBeGreaterThan(
    Number(firstPage?.getBoundingClientRect().bottom),
  )

  const newerPages = canvas.getByRole('button', { name: 'Newer' })

  await expect(newerPages).toHaveTextContent('Newer')
  await expect(newerPages.querySelector('svg')).toBeNull()
}

export const NothingSticksOut: Story = { play: staysInside }

export const PagesFitAPhone: Story = {
  // 320 wide.
  globals: { viewport: { value: 'mobile1' } },
  render: PagesOnAPhone,
  play: keepsPagesInside,
}

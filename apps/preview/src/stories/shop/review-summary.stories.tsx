import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { ReviewSummary } from 'touchmade/review-summary'

import copy from '@/copy/review-summary.json'
import { ReviewSummaryExamples } from '@/examples/shop/review-summary-examples'
import { ReviewSummaryShowcase } from '@/examples/shop/review-summary-showcase'

const meta = {
  title: 'Review summary',
  component: ReviewSummaryShowcase,
} satisfies Meta<typeof ReviewSummaryShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const heavyName = 'heavy, 58 reviews, 41% of them happy'

// The line is also said to a screen reader, so it is there twice.
async function findLine(canvas: PlayStep['canvas'], line: string) {
  await waitFor(async function isShown() {
    await expect(canvas.getAllByText(line).length).toBeGreaterThan(1)
  })
}

async function filterByAWord({ canvas, userEvent }: PlayStep) {
  const heavy = canvas.getByRole('button', { name: heavyName })

  await userEvent.click(heavy)
  await expect(heavy).toHaveAttribute('aria-pressed', 'true')
  await findLine(canvas, '58 reviews about heavy')
  await expect(canvas.getByText('Tomas Lind')).toBeVisible()

  await userEvent.click(heavy)
  await waitFor(async function isGone() {
    await expect(canvas.queryByText('Tomas Lind')).toBeNull()
  })
}

async function filterByStars({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: '2 stars, 11 reviews' }),
  )
  await findLine(canvas, '11 reviews with 2 stars')
  await expect(canvas.getByText('Peter Novak')).toBeVisible()

  // Only the app knows how many reviews have both.
  await userEvent.click(canvas.getByRole('button', { name: heavyName }))
  await findLine(canvas, 'With 2 stars about heavy')

  await userEvent.click(canvas.getByRole('button', { name: 'Show all' }))
  await waitFor(async function showsEverything() {
    await expect(canvas.queryByRole('button', { name: 'Show all' })).toBeNull()
  })
}

async function readsWithoutTheColors({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('img', { name: '4.5 out of 5 stars, 312 reviews' }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('img', { name: '2.0 out of 5 stars' }),
  ).toBeVisible()
}

async function staysHonest({ canvas }: PlayStep) {
  // Almost everybody gave five stars, but not everybody.
  await expect(canvas.getByText('4.9')).toBeVisible()
  await expect(canvas.getByText('No reviews yet')).toBeVisible()
  await expect(canvas.queryByText('5.0')).toBeNull()

  for (const emptyRow of canvas.getAllByRole('button', {
    name: '2 stars, 0 reviews',
  })) {
    await expect(emptyRow).toBeDisabled()
  }
}

async function fitsWithoutScrolling({ canvas }: PlayStep) {
  for (const button of canvas.getAllByRole('button')) {
    await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(320)
  }

  const praise = canvas.getByText(copy.goodTitle).getBoundingClientRect()
  const criticism = canvas.getByText(copy.criticalTitle).getBoundingClientRect()

  await expect(criticism.top).toBeGreaterThan(praise.bottom)
}

function showPreview() {
  return <ReviewSummaryExamples />
}

function showOnANarrowPhone() {
  return (
    <View style={styles.narrowPhone}>
      <ReviewSummaryShowcase />
    </View>
  )
}

export const ByAWord: Story = { play: filterByAWord }

export const ByStars: Story = { play: filterByStars }

export const ScreenReader: Story = { play: readsWithoutTheColors }

export const EveryState: Story = { render: showPreview, play: staysHonest }

function showWithoutAColor() {
  return <ReviewSummary counts={copy.fewCounts} />
}

// In a shop they stand above reviews with stars, and those are gold.
export const StarsAreGoldInEveryBarToo: Story = {
  render: showWithoutAColor,
  async play({ canvasElement }) {
    const starsBesideBars = canvasElement.querySelectorAll(
      '[role=button] path[fill="#ffc61a"]',
    )
    const averageStars = canvasElement.querySelectorAll(
      '[role=img] path[fill="#ffc61a"]',
    )

    await expect(starsBesideBars).toHaveLength(5)
    await expect(averageStars.length).toBeGreaterThan(0)
  },
}

export const NarrowPhone: Story = {
  render: showOnANarrowPhone,
  play: fitsWithoutScrolling,
}

const styles = StyleSheet.create({
  narrowPhone: {
    width: 320,
    paddingHorizontal: 12,
  },
})

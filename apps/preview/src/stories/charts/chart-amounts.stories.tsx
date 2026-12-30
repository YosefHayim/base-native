import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { BarsWithLine } from 'touchmade/bars-with-line'
import { GoalBar } from 'touchmade/goal-bar'
import { HundredSquares } from 'touchmade/hundred-squares'
import { MoneyFlow } from 'touchmade/money-flow'
import { RankedList } from 'touchmade/ranked-list'
import { WaterfallChart } from 'touchmade/waterfall-chart'

const BILLIONS = 48200000000
const readings = [
  { label: 'Mon', amount: -BILLIONS },
  { label: 'Tue', amount: BILLIONS },
]
const parts = [
  { name: 'Sales', amount: BILLIONS },
  { name: 'Repairs', amount: BILLIONS / 2 },
  { name: 'Small gifts', amount: 5 },
  { name: 'Returns', amount: -BILLIONS },
]
const partsWithoutNumber = [
  { name: 'Broken', amount: Number.NaN },
  { name: 'Sales', amount: 300 },
  { name: 'Repairs', amount: 100 },
]

const meta = {
  title: 'Amounts in charts',
  component: LongAmountsStory,
} satisfies Meta<typeof LongAmountsStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function writeDollars(amount: number) {
  return amount.toLocaleString('en', { style: 'currency', currency: 'USD' })
}

const styles = StyleSheet.create({
  // As narrow as the smallest phone.
  phone: {
    width: 320,
    gap: 40,
  },
})

function LongAmountsStory() {
  return (
    <View style={styles.phone} testID="phone">
      <WaterfallChart
        entrance="none"
        formatValue={writeDollars}
        label="Balance"
        start={{ name: 'January', amount: BILLIONS }}
        steps={[
          { name: 'Sales', change: BILLIONS },
          { name: 'Rent', change: -BILLIONS },
        ]}
      />
      <GoalBar
        entrance="none"
        formatValue={writeDollars}
        goals={[
          {
            name: 'Sales',
            amount: -BILLIONS,
            goal: BILLIONS,
            earlier: BILLIONS,
          },
        ]}
        label="Goals"
      />
      <BarsWithLine
        bars={{ name: 'Sales', readings }}
        entrance="none"
        formatBars={writeDollars}
        formatLine={writeDollars}
        label="Sales in two fields"
        line={{ name: 'Target', readings }}
      />
      <BarsWithLine
        bars={{ name: 'Sales', readings }}
        entrance="none"
        formatBars={writeDollars}
        formatLine={writeDollars}
        label="Sales and target"
        line={{ name: 'Target', readings }}
        scale="shared"
      />
      <MoneyFlow
        entrance="none"
        formatValue={writeDollars}
        label="Money"
        sources={parts}
        uses={[{ name: 'Rent', amount: BILLIONS }]}
      />
      <HundredSquares
        entrance="none"
        formatValue={writeDollars}
        label="Parts"
        parts={parts}
      />
      <RankedList
        entrance="none"
        formatValue={writeDollars}
        label="Ranking"
        rows={parts}
      />
    </View>
  )
}

function MissingNumbersStory() {
  return (
    <View style={styles.phone}>
      <WaterfallChart
        entrance="none"
        label="Balance"
        steps={[
          { name: 'Sales', change: 300 },
          { name: 'Broken', change: Number.NaN },
        ]}
      />
      <GoalBar
        entrance="none"
        goals={[
          { name: 'Broken', amount: Number.NaN, goal: 400 },
          { name: 'Visitors', amount: 300, goal: 400 },
        ]}
        label="Goals"
      />
      <BarsWithLine
        bars={{
          name: 'Orders',
          readings: [
            { label: 'Mon', amount: 300 },
            { label: 'Tue', amount: Number.NaN },
          ],
        }}
        entrance="none"
        label="Orders and visitors"
        line={{ name: 'Visitors', readings }}
      />
      <MoneyFlow
        entrance="none"
        label="Money"
        sources={[{ name: 'Wages', amount: 400 }]}
        uses={partsWithoutNumber}
      />
      <HundredSquares
        entrance="none"
        label="Parts"
        parts={partsWithoutNumber}
      />
      <RankedList entrance="none" label="Ranking" rows={partsWithoutNumber} />
    </View>
  )
}

function HiddenRowStory() {
  return (
    <RankedList
      entrance="none"
      label="Ranking"
      mostRows={2}
      rows={[
        { name: 'Desk', amount: 300 },
        { name: 'Lamp', amount: 200 },
        { name: 'Chair', amount: 60 },
      ]}
      value="Chair"
    />
  )
}

async function findNoCutAmount({ canvas }: PlayStep) {
  await waitFor(function checkAmounts() {
    const amounts = canvas.getAllByText(function isMoney(words) {
      return words.includes('$')
    })
    const phone = canvas.getByTestId('phone').getBoundingClientRect()

    expect(amounts.length).toBeGreaterThan(30)

    for (const amount of amounts) {
      const place = amount.getBoundingClientRect()

      expect(
        amount.scrollWidth,
        `${amount.textContent} is cut`,
      ).toBeLessThanOrEqual(amount.clientWidth)
      expect(
        place.right,
        `${amount.textContent} leaves its place`,
      ).toBeLessThanOrEqual(phone.right + 1)
    }
  })
}

async function readMissingNumbers({ canvas }: PlayStep) {
  await expect(canvas.getByRole('slider', { name: 'Balance' })).toHaveAttribute(
    'aria-valuetext',
    'End: 300',
  )
  await expect(canvas.getByRole('slider', { name: 'Goals' })).toHaveAttribute(
    'aria-valuetext',
    'Broken: –, Goal 400',
  )
  await expect(
    canvas.getByRole('slider', { name: 'Orders and visitors' }),
  ).toHaveAttribute(
    'aria-valuetext',
    'Tue: Orders no number, Visitors 48200000000',
  )
  await expect(
    canvas.getByRole('button', { name: 'Broken, –, Money out' }),
  ).toBeInTheDocument()
  await expect(
    canvas.getAllByRole('button', { name: 'Broken, –' }),
  ).toHaveLength(2)
  await expect(
    canvas.getByRole('button', { name: 'Place 1, Sales, 300' }),
  ).toBeInTheDocument()
  await expect(canvas.queryByText('NaN')).not.toBeInTheDocument()
}

async function readHiddenRow({ canvas }: PlayStep) {
  await expect(canvas.getByText('Chair')).toBeInTheDocument()
  await expect(canvas.getByText('140')).toBeInTheDocument()
}

export const NeverCut: Story = {
  play: findNoCutAmount,
}

export const NoNumber: Story = {
  render: MissingNumbersStory,
  play: readMissingNumbers,
}

export const ChosenRowIsHidden: Story = {
  render: HiddenRowStory,
  play: readHiddenRow,
}

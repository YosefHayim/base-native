import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import {
  Chart,
  ChartBars,
  type ChartReading,
  type ChartType,
} from 'touchmade/chart'
import { DesignProvider, useDesign } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']

const styles = StyleSheet.create({
  page: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 32,
    padding: 16,
  },
  place: {
    flexBasis: 320,
    flexGrow: 1,
    flexShrink: 1,
    maxWidth: 440,
  },
})

function nameMonths(amounts: readonly number[]): ChartReading[] {
  return MONTHS.map(function nameMonth(label, month) {
    return { label, amount: amounts[month] ?? 0 }
  })
}

const months = [
  { name: 'Shop', readings: nameMonths([420, -180, 260, -90, 310, 540]) },
  { name: 'Market', readings: nameMonths([120, -60, -140, 80, 160, 210]) },
]

const unknownMonth = [
  {
    name: 'Shop',
    readings: nameMonths([420, -180, Number.NaN, -90, 310, 540]),
  },
]

const onlyLosses = [
  { name: 'Repairs', readings: nameMonths([-120, -40, -310, -90, -60, -200]) },
]

function GainsAndLosses() {
  const design = useDesign()

  return (
    <View style={[styles.page, { backgroundColor: design.background }]}>
      <Place name="bars" type="bars" />
      <Place name="stacked" type="stacked" />
      <View style={styles.place} testID="sideways">
        <ChartBars axis="horizontal" entrance="none" series={months} />
      </View>
      <Place name="area" type="area" />
      <Place name="line" type="line" />
      <Place name="steps" type="steps" />
      <View style={styles.place} testID="unknown month">
        <Chart entrance="none" series={unknownMonth} type="bars" />
      </View>
      <View style={styles.place} testID="unknown month in a line">
        <Chart entrance="none" series={unknownMonth} type="area" />
      </View>
      <View style={styles.place} testID="only losses">
        <Chart entrance="none" series={onlyLosses} type="bars" />
      </View>
    </View>
  )
}

function Place({ name, type }: { name: string; type: ChartType }) {
  return (
    <View style={styles.place} testID={name}>
      <Chart entrance="none" series={months} type={type} />
    </View>
  )
}

const meta = {
  title: 'Gains and losses',
  component: GainsAndLosses,
} satisfies Meta<typeof GainsAndLosses>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const MONTHS_OF_BOTH = 12

// Bars of the second series have a drawn edge and a fill of their own.
async function showEveryMonth({ canvas }: PlayStep) {
  await waitFor(function everyMonthHasABar() {
    for (const name of ['bars', 'stacked', 'sideways']) {
      const bars = canvas.getByTestId(name).querySelectorAll('svg rect')

      expect(bars.length).toBeGreaterThanOrEqual(MONTHS_OF_BOTH)
    }
  })

  const knownBars = canvas
    .getByTestId('unknown month')
    .querySelectorAll('svg rect')

  await expect(knownBars).toHaveLength(MONTHS.length - 1)
}

export const LossesHangBelowZero: Story = { play: showEveryMonth }

export const Dark: Story = {
  render() {
    return (
      <DesignProvider colorMode="dark">
        <GainsAndLosses />
      </DesignProvider>
    )
  },
}

export const DarkRightToLeft: Story = {
  render() {
    return (
      <DesignProvider colorMode="dark">
        <DirectionProvider direction="rtl">
          <GainsAndLosses />
        </DirectionProvider>
      </DesignProvider>
    )
  },
}

export const RightToLeft: Story = {
  play: showEveryMonth,
  render() {
    return (
      <DirectionProvider direction="rtl">
        <GainsAndLosses />
      </DirectionProvider>
    )
  },
}

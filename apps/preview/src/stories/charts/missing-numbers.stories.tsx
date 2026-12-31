import type { Meta, StoryObj } from '@storybook/react-native'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, spyOn, waitFor } from 'storybook/test'
import { BarsWithLine } from 'touchmade/bars-with-line'
import { CandlestickChart } from 'touchmade/candlestick-chart'
import { Chart, ChartBars } from 'touchmade/chart'
import { FunnelChart } from 'touchmade/funnel-chart'
import { GroupedBars } from 'touchmade/grouped-bars'
import { HeatMap } from 'touchmade/heat-map'
import { LiveChart } from 'touchmade/live-chart'
import { Metric } from 'touchmade/metric'
import { PieChart } from 'touchmade/pie-chart'
import { RadarChart } from 'touchmade/radar-chart'
import { ScatterChart } from 'touchmade/scatter-chart'
import { StreakMap } from 'touchmade/streak-map'
import { Treemap } from 'touchmade/treemap'
import { TrendLine } from 'touchmade/trend-line'

const styles = StyleSheet.create({
  column: {
    gap: 24,
    width: 360,
  },
})

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const UNKNOWN = Number.NaN
const ONE_DAY_MISSING = [30, 42, UNKNOWN, 51, 47, 64, 58]
const EIGHT_IN_THE_MORNING = 1_830_000_000_000

function nameDays(amounts: readonly number[]) {
  return amounts.map(function nameDay(amount, day) {
    return { label: DAY_LETTERS[day] ?? '', amount }
  })
}

function openDays(prices: readonly number[]) {
  return prices.map(function openDay(price, day) {
    return {
      label: `${day + 1} Mar`,
      open: price,
      high: price + 6,
      low: price - 6,
      close: price + 3,
      volume: price * 10,
    }
  })
}

function measureEverySecond(heats: readonly number[]) {
  return heats.map(function measure(value, second) {
    return { time: EIGHT_IN_THE_MORNING + second * 1000, value }
  })
}

function placeDays(amounts: readonly number[]) {
  return amounts.map(function placeDay(amount, day) {
    return { x: day, y: amount }
  })
}

function scoreDays(amounts: readonly number[]) {
  return amounts.map(function scoreDay(amount, day) {
    return { label: DAY_LETTERS[day] ?? '', portion: amount / 100 }
  })
}

interface EveryChartProps {
  // Of the seven days of one week.
  loaves: readonly number[]
}

function EveryChart({ loaves }: EveryChartProps) {
  const [monday = 0, tuesday = 0, wednesday = 0] = loaves
  const readings = nameDays(loaves)
  const week = [{ name: 'Loaves', readings }]

  const breads = [
    { name: 'Rye', amount: monday },
    { name: 'Oat', amount: wednesday },
    { name: 'Spelt', amount: tuesday },
  ]

  return (
    <View style={styles.column}>
      <Place name="line">
        <Chart entrance="none" series={week} />
      </Place>
      <Place name="area">
        <Chart entrance="none" series={week} type="area" />
      </Place>
      <Place name="steps">
        <Chart entrance="none" series={week} type="steps" />
      </Place>
      <Place name="bars">
        <Chart entrance="none" series={week} type="bars" />
      </Place>
      <Place name="stacked">
        <Chart entrance="none" series={week} type="stacked" />
      </Place>
      <Place name="sideways bars">
        <ChartBars axis="horizontal" entrance="none" series={week} />
      </Place>
      <Place name="grouped bars">
        <GroupedBars entrance="none" label="Loaves" series={week} />
      </Place>
      <Place name="stacked groups">
        <GroupedBars
          entrance="none"
          label="Loaves"
          layout="stacked"
          series={week}
        />
      </Place>
      <Place name="bars with line">
        <BarsWithLine
          bars={{ name: 'Loaves', readings }}
          entrance="none"
          label="Loaves"
          line={{ name: 'Orders', readings }}
        />
      </Place>
      <Place name="candles">
        <CandlestickChart
          days={openDays(loaves)}
          entrance="none"
          label="Wheat"
        />
      </Place>
      <Place name="live">
        <LiveChart
          entrance="none"
          label="Oven"
          paused={true}
          points={measureEverySecond(loaves)}
          seconds={8}
        />
      </Place>
      <Place name="scatter">
        <ScatterChart
          acrossLabel="Day"
          entrance="none"
          groups={[{ name: 'Loaves', points: placeDays(loaves) }]}
          label="Loaves"
          trend={true}
          upLabel="Sold"
        />
      </Place>
      <Place name="heat map">
        <HeatMap
          columns={DAY_LETTERS}
          entrance="none"
          label="Loaves"
          rows={['Rye']}
          values={[loaves]}
        />
      </Place>
      <Place name="radar">
        <RadarChart entrance="none" scores={scoreDays(loaves)} />
      </Place>
      <Place name="pie">
        <PieChart entrance="none" layout="legend" slices={breads} />
      </Place>
      <Place name="treemap">
        <Treemap entrance="none" label="Bread" parts={breads} />
      </Place>
      <Place name="funnel">
        <FunnelChart entrance="none" label="Orders" steps={breads} />
      </Place>
      <Place name="streak map">
        <StreakMap
          days={{
            '2027-01-04': monday,
            '2027-01-05': tuesday,
            '2027-01-06': wednesday,
          }}
          from={new Date(2027, 0, 1)}
          locale="en-GB"
          to={new Date(2027, 1, 1)}
        />
      </Place>
      <Place name="trend line">
        <TrendLine amounts={loaves} entrance="none" label="Loaves" />
      </Place>
      <Place name="metric">
        <Metric
          change={null}
          entrance="none"
          figure="292"
          label="Loaves"
          line={{ amounts: loaves, label: 'Loaves of the week' }}
          mark={null}
          menu={null}
        />
      </Place>
    </View>
  )
}

function Place({ name, children }: { name: string; children: ReactNode }) {
  return <View testID={name}>{children}</View>
}

const meta = {
  title: 'Missing numbers',
  component: EveryChart,
  args: {
    loaves: ONE_DAY_MISSING,
  },
} satisfies Meta<typeof EveryChart>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const CHARTS = [
  'line',
  'area',
  'steps',
  'bars',
  'stacked',
  'sideways bars',
  'grouped bars',
  'stacked groups',
  'bars with line',
  'candles',
  'live',
  'scatter',
  'heat map',
  'radar',
  'pie',
  'treemap',
  'funnel',
  'streak map',
  'trend line',
  'metric',
]

// The charts draw their paths once they know how wide they are.
async function writeOnlyNumbers({ canvas }: PlayStep) {
  await waitFor(function theStripIsMeasured() {
    const strip = canvas.getByTestId('grouped bars').querySelectorAll('svg')

    expect(strip.length).toBeGreaterThan(1)
  })

  const spoiledCharts = CHARTS.filter(function writesNoNumber(name) {
    const drawing = canvas.getByTestId(name).innerHTML

    return drawing.includes('NaN') || drawing.includes('Infinity')
  })

  await expect(spoiledCharts).toEqual([])
}

async function leaveOneGap(step: PlayStep) {
  await waitFor(function theBarsAreDrawn() {
    const bars = step.canvas.getByTestId('bars').querySelectorAll('svg rect')

    expect(bars.length).toBeGreaterThan(0)
  })

  await writeOnlyNumbers(step)

  for (const name of ['bars', 'stacked', 'sideways bars']) {
    const knownBars = step.canvas.getByTestId(name).querySelectorAll('svg rect')

    await expect(knownBars).toHaveLength(ONE_DAY_MISSING.length - 1)
  }
}

export const OneMissingNumberSpoilsNoChart: Story = { play: leaveOneGap }

export const AWeekOfZerosSpoilsNoChart: Story = {
  args: { loaves: [0, 0, 0, 0, 0, 0, 0] },
  play: writeOnlyNumbers,
}

export const AnUnknownWeekSpoilsNoChart: Story = {
  args: {
    loaves: [UNKNOWN, UNKNOWN, UNKNOWN, UNKNOWN, UNKNOWN, UNKNOWN, UNKNOWN],
  },
  play: writeOnlyNumbers,
}

const bothWays = [
  {
    name: 'Shop',
    readings: nameDays([-50, -30, -10, 10, 30, 50, 70]),
  },
]

function RepeatedDays() {
  return (
    <View style={styles.column}>
      <Chart entrance="none" series={bothWays} type="bars" />
      <ChartBars axis="horizontal" entrance="none" series={bothWays} />
      <RadarChart entrance="none" scores={scoreDays(ONE_DAY_MISSING)} />
      <GroupedBars entrance="none" label="Shop" series={bothWays} />
    </View>
  )
}

export const DaysMayHaveTheSameLetter: Story = {
  render: RepeatedDays,
  beforeEach() {
    spyOn(console, 'error')
  },
  async play({ canvas }) {
    await waitFor(function everyDayIsNamed() {
      expect(canvas.getAllByText('S').length).toBeGreaterThanOrEqual(6)
    })
    await expect(console.error).not.toHaveBeenCalled()
  },
}

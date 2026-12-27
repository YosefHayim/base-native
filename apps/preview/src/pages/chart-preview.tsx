import {
  Chart,
  ChartBars,
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartLine,
  type ChartReading,
  type ChartSeries,
  ChartStyle,
  ChartTooltip,
  ChartTooltipContent,
} from 'base-native/chart'
import { design } from 'base-native/design'
import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import copy from '@/copy/chart.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const shortBarHeight = 40
const middleBarHeight = 80
const tallBarHeight = 120

const chartSeries = {
  january: { label: copy.january },
  february: { label: copy.february },
  march: { label: copy.march },
} satisfies ChartConfig

const looks = StyleSheet.create({
  sample: {
    width: '100%',
    gap: design.dialogGap,
  },
  plot: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: design.captionGap,
  },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: design.dialogGap,
  },
  bar: {
    width: design.controlHeight,
    backgroundColor: design.primary,
  },
  shortBar: {
    height: shortBarHeight,
  },
  middleBar: {
    height: middleBarHeight,
  },
  tallBar: {
    height: tallBarHeight,
  },
})

interface ChartSample {
  name: string
  amount: string
  barLook: StyleProp<ViewStyle>
}

const CHART_BARS: readonly ChartSample[] = [
  {
    name: copy.january,
    amount: String(shortBarHeight),
    barLook: [looks.bar, looks.shortBar],
  },
  {
    name: copy.february,
    amount: String(middleBarHeight),
    barLook: [looks.bar, looks.middleBar],
  },
  {
    name: copy.march,
    amount: String(tallBarHeight),
    barLook: [looks.bar, looks.tallBar],
  },
]

function readSampleName(sample: ChartSample) {
  return sample.name
}

const legendNames = CHART_BARS.map(readSampleName)

interface PressedBar {
  name: string
  amount: string
}

interface ChartSampleBarProps {
  sample: ChartSample
  onBarPress: (pressedBar: PressedBar) => void
}

function ChartSampleBar({ sample, onBarPress }: ChartSampleBarProps) {
  function handleBarPress() {
    onBarPress({ name: sample.name, amount: sample.amount })
  }

  return (
    <Pressable
      accessibilityLabel={sample.name}
      accessibilityRole="button"
      onPress={handleBarPress}
      style={sample.barLook}
    />
  )
}

interface PressedTipProps {
  pressedBar: PressedBar | null
}

function PressedTip({ pressedBar }: PressedTipProps) {
  const isThereNoBar = pressedBar == null

  if (isThereNoBar) {
    return null
  }

  return (
    <ChartTooltip>
      <ChartTooltipContent label={pressedBar.name} value={pressedBar.amount} />
    </ChartTooltip>
  )
}

const visitReadings = [
  { label: copy.jan, amount: copy.visitJanuary },
  { label: copy.feb, amount: copy.visitFebruary },
  { label: copy.mar, amount: copy.visitMarch },
  { label: copy.apr, amount: copy.visitApril },
  { label: copy.may, amount: copy.visitMay },
  { label: copy.jun, amount: copy.visitJune },
] satisfies readonly ChartReading[]

const signupReadings = [
  { label: copy.jan, amount: copy.signupJanuary },
  { label: copy.feb, amount: copy.signupFebruary },
  { label: copy.mar, amount: copy.signupMarch },
  { label: copy.apr, amount: copy.signupApril },
  { label: copy.may, amount: copy.signupMay },
  { label: copy.jun, amount: copy.signupJune },
] satisfies readonly ChartReading[]

const visits = {
  name: copy.visits,
  readings: visitReadings,
} satisfies ChartSeries

const signups = {
  name: copy.signups,
  readings: signupReadings,
} satisfies ChartSeries

const oneSeries = [visits]
const twoSeries = [visits, signups]
const savedSeries = [{ name: copy.saved, readings: copy.savedReadings }]
const orderSeries = [{ name: copy.orders, readings: copy.orderReadings }]
const twoBreads = copy.breadSeries.slice(0, 2)

const breadColors = {
  Rye: { label: 'Rye', color: '#9a5b13' },
  Wheat: { label: 'Wheat', color: '#d08a1d' },
} satisfies ChartConfig

function writeEuros(amount: number) {
  return copy.money.replace('{amount}', String(amount))
}

export function ChartPressedBars() {
  const [pressedBar, setPressedBar] = useState<PressedBar | null>(null)

  function rememberPressedBar(nextBar: PressedBar) {
    setPressedBar(nextBar)
  }

  function showChartBar(sample: ChartSample) {
    return (
      <ChartSampleBar
        key={sample.name}
        onBarPress={rememberPressedBar}
        sample={sample}
      />
    )
  }

  return (
    <View style={looks.sample}>
      <ChartContainer config={chartSeries}>
        <View style={looks.plot}>
          <ChartStyle />
          <PressedTip pressedBar={pressedBar} />
          <View style={looks.bars}>{CHART_BARS.map(showChartBar)}</View>
        </View>
      </ChartContainer>

      <ChartLegend>
        <ChartLegendContent names={legendNames} />
      </ChartLegend>
    </View>
  )
}

export function ChartPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.chartNote} title={copy.casesTitle}>
        <SampleCase api={copy.lineApi} name={copy.oneLine} span="half">
          <ChartLine entrance="none" series={oneSeries} />
        </SampleCase>

        <SampleCase api={copy.barsApi} name={copy.groupedBars} span="half">
          <ChartBars entrance="none" series={twoSeries} />
        </SampleCase>

        <SampleCase api={copy.areaApi} name={copy.areaName} span="half">
          <Chart
            entrance="none"
            formatValue={writeEuros}
            series={savedSeries}
            type="area"
          />
        </SampleCase>

        <SampleCase api={copy.stackedApi} name={copy.stackedName} span="half">
          <Chart entrance="none" series={twoSeries} type="stacked" />
        </SampleCase>

        <SampleCase api={copy.sidewaysApi} name={copy.sidewaysName} span="half">
          <ChartBars axis="horizontal" entrance="none" series={orderSeries} />
        </SampleCase>

        <SampleCase
          line={copy.fourLinesNote}
          name={copy.fourLinesName}
          span="half"
        >
          <ChartLine entrance="none" series={copy.breadSeries} />
        </SampleCase>

        <SampleCase
          line={copy.fourBarsNote}
          name={copy.fourBarsName}
          span="half"
        >
          <ChartBars entrance="none" series={copy.breadSeries} />
        </SampleCase>

        <SampleCase
          api={copy.ownColorsApi}
          name={copy.ownColorsName}
          span="half"
        >
          <ChartContainer config={breadColors}>
            <ChartBars entrance="none" series={twoBreads} />
          </ChartContainer>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

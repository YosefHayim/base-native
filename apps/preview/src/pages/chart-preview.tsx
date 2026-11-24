import {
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
import { theme } from 'base-native/theme'
import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import copy from '@/copy/chart.json'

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
    gap: theme.dialogGap,
  },
  plot: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: theme.captionGap,
  },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: theme.dialogGap,
  },
  bar: {
    width: theme.controlHeight,
    backgroundColor: theme.primary,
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
  stack: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
    width: '100%',
  },
  gallerySample: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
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

interface ChartGallerySample {
  caption: string
  chart: ReactNode
}

function showGallerySample(sample: ChartGallerySample) {
  return (
    <View key={sample.caption} style={looks.gallerySample}>
      <Text style={looks.caption}>{sample.caption}</Text>
      {sample.chart}
    </View>
  )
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
  const gallerySamples: readonly ChartGallerySample[] = [
    {
      caption: copy.oneLine,
      chart: <ChartLine series={oneSeries} />,
    },
    {
      caption: copy.groupedBars,
      chart: <ChartBars series={twoSeries} />,
    },
  ]

  return (
    <View style={looks.stack}>{gallerySamples.map(showGallerySample)}</View>
  )
}

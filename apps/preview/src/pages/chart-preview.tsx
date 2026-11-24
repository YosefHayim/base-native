import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartStyle,
  ChartTooltip,
  ChartTooltipContent,
} from 'base-native/chart'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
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

export function ChartPreview() {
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

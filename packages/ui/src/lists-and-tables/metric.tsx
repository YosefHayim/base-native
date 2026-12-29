import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { FeaturedIcon } from '../icons/featured-icon'
import { ArrowDownMark, ArrowUpMark } from '../icons/marks'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../overlays/dropdown-menu'
import { type MetricChartType, MetricDrawing } from './metric-drawing'

export type { MetricChartType } from './metric-drawing'

type MetricTrend = 'positive' | 'negative'

interface MetricChange {
  amount: string
  comparison: string
  trend: MetricTrend
}

interface MetricLine {
  amounts: readonly number[]
  label: string
}

interface MetricMenuAction {
  id: string
  label: string
}

interface MetricMenu {
  actions: readonly MetricMenuAction[]
  overflowLabel: string
  onActionPress?: (actionId: string) => void
}

interface TrendMarkProps {
  trend: MetricTrend
}

interface MetricProps {
  change: MetricChange | null
  figure: string
  label: string
  line: MetricLine | null
  chartType?: MetricChartType
  mark: string | null
  menu: MetricMenu | null
  numberEffect?: NumberEffect
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function showMark(mark: string | null, looks: Looks) {
  const isMarkMissing = mark == null

  if (isMarkMissing) {
    return null
  }

  return (
    <FeaturedIcon size="sm" variant="light">
      <Text style={looks.markGlyph}>{mark}</Text>
    </FeaturedIcon>
  )
}

function showMenu(menu: MetricMenu | null, looks: Looks) {
  const isMenuMissing = menu == null

  if (isMenuMissing) {
    return null
  }

  const onActionPress = menu.onActionPress

  function showMenuAction(action: MetricMenuAction) {
    function pressAction() {
      if (onActionPress != null) {
        onActionPress(action.id)
      }
    }

    return (
      <DropdownMenuItem key={action.id} onPress={pressAction}>
        {action.label}
      </DropdownMenuItem>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger style={looks.overflow}>
        <Text style={looks.overflowLabel}>{menu.overflowLabel}</Text>
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        {menu.actions.map(showMenuAction)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function showChange(change: MetricChange | null, looks: Looks) {
  const isChangeMissing = change == null

  if (isChangeMissing) {
    return null
  }

  const changeLook = pickChangeLook(change.trend, looks)

  return (
    <CrossFade name={`${change.trend} ${change.amount} ${change.comparison}`}>
      <View style={looks.changeLine}>
        <TrendMark trend={change.trend} />
        <Text style={changeLook}>{change.amount}</Text>
        <Text style={looks.comparison}>{change.comparison}</Text>
      </View>
    </CrossFade>
  )
}

function TrendMark({ trend }: TrendMarkProps) {
  const design = useDesign()
  const isPositive = trend == 'positive'

  if (isPositive) {
    return <ArrowUpMark />
  }

  return <ArrowDownMark color={design.destructiveInk} />
}

function showDrawing(line: MetricLine | null, chartType: MetricChartType) {
  if (line == null || line.amounts.length == 0) {
    return null
  }

  return (
    <MetricDrawing amounts={line.amounts} label={line.label} type={chartType} />
  )
}

export function Metric({
  change,
  figure,
  label,
  line,
  chartType = 'line',
  mark,
  menu,
  numberEffect,
  style,
  entrance,
}: MetricProps) {
  const looks = useLooks(describeLooks)
  const shownMark = showMark(mark, looks)
  const shownMenu = showMenu(menu, looks)
  const shownChange = showChange(change, looks)
  const shownLine = showDrawing(line, chartType)

  return (
    <Entrance preset={entrance} style={looks.frame}>
      <View style={[looks.card, style]}>
        {shownMark}

        <View style={looks.copy}>
          <View style={looks.labelLine}>
            <Text style={looks.label}>{label}</Text>
            {shownMenu}
          </View>

          <MovingNumber effect={numberEffect} style={looks.figure}>
            {figure}
          </MovingNumber>
          {shownChange}
        </View>

        {shownLine}
      </View>
    </Entrance>
  )
}

const cardBorderWidth = 1
const cardMaxWidth = 320
const copyFlex = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      maxWidth: cardMaxWidth,
    },
    card: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
      width: '100%',
      maxWidth: cardMaxWidth,
      padding: design.dialogPadding,
      borderWidth: cardBorderWidth,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.card,
    },
    copy: {
      flexGrow: copyFlex,
      flexShrink: copyFlex,
      minWidth: 0,
      gap: design.captionGap,
    },
    labelLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.actionGap,
    },
    label: {
      flexShrink: copyFlex,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    figure: {
      color: design.foreground,
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    changeLine: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: design.captionGap,
    },
    changePositive: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    changeNegative: {
      color: design.destructiveInk,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    comparison: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    markGlyph: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    overflow: {
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: design.controlHeightSmall,
      minHeight: design.controlHeightSmall,
      paddingHorizontal: design.actionGap,
      borderRadius: design.radiusMedium,
    },
    overflowLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickChangeLook(trend: MetricTrend, looks: Looks): TextStyle {
  switch (trend) {
    case 'positive':
      return looks.changePositive

    case 'negative':
      return looks.changeNegative
  }
}

prepareLooks(describeLooks)

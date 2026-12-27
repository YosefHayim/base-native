import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { CrossFade } from './cross-fade'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { Entrance, type EntrancePreset } from './entrance'
import { FeaturedIcon } from './featured-icon'
import { ArrowDownMark, ArrowUpMark } from './marks'
import { type MetricChartType, MetricDrawing } from './metric-drawing'
import { MovingNumber, type NumberEffect } from './moving-number'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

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
  const theme = useTheme()
  const isPositive = trend == 'positive'

  if (isPositive) {
    return <ArrowUpMark />
  }

  return <ArrowDownMark color={theme.destructive} />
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

          <MovingNumber
            effect={numberEffect}
            frameStyle={looks.figurePlace}
            style={[looks.figurePlace, looks.figure]}
          >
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

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      maxWidth: cardMaxWidth,
    },
    card: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.dialogGap,
      width: '100%',
      maxWidth: cardMaxWidth,
      padding: theme.dialogPadding,
      borderWidth: cardBorderWidth,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.card,
    },
    copy: {
      flexGrow: copyFlex,
      flexShrink: copyFlex,
      minWidth: 0,
      gap: theme.captionGap,
    },
    labelLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.actionGap,
    },
    label: {
      flexShrink: copyFlex,
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    // Under the label, also in a language that reads from right to left.
    figurePlace: {
      alignSelf: 'flex-start',
    },
    figure: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    changeLine: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: theme.captionGap,
    },
    changePositive: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    changeNegative: {
      color: theme.destructive,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    comparison: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    markGlyph: {
      color: theme.foreground,
      fontSize: theme.bodySize,
      fontWeight: '600',
    },
    overflow: {
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: theme.controlHeightSmall,
      minHeight: theme.controlHeightSmall,
      paddingHorizontal: theme.actionGap,
      borderRadius: theme.radiusMedium,
    },
    overflowLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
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

import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { FeaturedIcon } from '../icons/featured-icon'
import { ArrowDownIcon } from '../icons/single/arrow-down-glyph'
import { ArrowUpIcon } from '../icons/single/arrow-up-glyph'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../overlays/dropdown-menu'
import { Text } from '../words-and-labels/text'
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

function showMark(mark: string | null, styles: Styles) {
  if (mark == null) {
    return null
  }

  return (
    <FeaturedIcon size="sm" variant="light">
      <Text style={styles.markGlyph}>{mark}</Text>
    </FeaturedIcon>
  )
}

function showMenu(menu: MetricMenu | null, styles: Styles) {
  if (menu == null) {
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
      <DropdownMenuTrigger style={styles.overflow}>
        <Text style={styles.overflowLabel}>{menu.overflowLabel}</Text>
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        {menu.actions.map(showMenuAction)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function showChange(change: MetricChange | null, styles: Styles) {
  if (change == null) {
    return null
  }

  const changeLook = pickChangeLook(change.trend, styles)

  return (
    <CrossFade name={`${change.trend} ${change.amount} ${change.comparison}`}>
      <View style={styles.changeLine}>
        <TrendMark trend={change.trend} />
        <Text style={changeLook}>{change.amount}</Text>
        <Text style={styles.comparison}>{change.comparison}</Text>
      </View>
    </CrossFade>
  )
}

function TrendMark({ trend }: TrendMarkProps) {
  const design = useDesign()

  if (trend == 'positive') {
    return <ArrowUpIcon width={16} />
  }

  return <ArrowDownIcon color={design.destructiveInk} width={16} />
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
  const styles = useStyles(createStyles)
  const shownMark = showMark(mark, styles)
  const shownMenu = showMenu(menu, styles)
  const shownChange = showChange(change, styles)
  const shownLine = showDrawing(line, chartType)

  return (
    <Entrance preset={entrance} style={styles.frame}>
      <View style={[styles.card, style]}>
        {shownMark}

        <View style={styles.copy}>
          <View style={styles.labelLine}>
            <Text style={styles.label}>{label}</Text>
            {shownMenu}
          </View>

          <MovingNumber effect={numberEffect} style={styles.figure}>
            {figure}
          </MovingNumber>
          {shownChange}
        </View>

        {shownLine}
      </View>
    </Entrance>
  )
}

const cardMaxWidth = 320

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.card,
    },
    copy: {
      flexGrow: 1,
      flexShrink: 1,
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
      flexShrink: 1,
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickChangeLook(trend: MetricTrend, styles: Styles): TextStyle {
  switch (trend) {
    case 'positive':
      return styles.changePositive

    case 'negative':
      return styles.changeNegative
  }
}

prepareStyles(createStyles)

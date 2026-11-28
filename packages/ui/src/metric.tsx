import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Polyline } from 'react-native-svg'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './dropdown-menu'
import { Entrance, type EntrancePreset } from './entrance'
import { FeaturedIcon } from './featured-icon'
import { ArrowDownMark, ArrowUpMark } from './marks'
import { theme } from './theme'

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
}

interface TrendMarkProps {
  trend: MetricTrend
}

interface MetricProps {
  change: MetricChange | null
  figure: string
  label: string
  line: MetricLine | null
  mark: string | null
  menu: MetricMenu | null
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function showMark(mark: string | null) {
  const isMarkMissing = mark == null

  if (isMarkMissing) {
    return null
  }

  return (
    <FeaturedIcon size="s" tone="light">
      <Text style={looks.markGlyph}>{mark}</Text>
    </FeaturedIcon>
  )
}

function showMenuAction(action: MetricMenuAction) {
  return <DropdownMenuItem key={action.id}>{action.label}</DropdownMenuItem>
}

function showMenu(menu: MetricMenu | null) {
  const isMenuMissing = menu == null

  if (isMenuMissing) {
    return null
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

function showChange(change: MetricChange | null) {
  const isChangeMissing = change == null

  if (isChangeMissing) {
    return null
  }

  const changeLook = pickChangeLook(change.trend)

  return (
    <View style={looks.changeLine}>
      <TrendMark trend={change.trend} />
      <Text style={changeLook}>{change.amount}</Text>
      <Text style={looks.comparison}>{change.comparison}</Text>
    </View>
  )
}

function TrendMark({ trend }: TrendMarkProps) {
  const isPositive = trend == 'positive'

  if (isPositive) {
    return <ArrowUpMark />
  }

  return <ArrowDownMark color={theme.destructive} />
}

function showSparkline(line: MetricLine | null) {
  const isLineMissing = line == null

  if (isLineMissing) {
    return null
  }

  const isLineEmpty = line.amounts.length == 0

  if (isLineEmpty) {
    return null
  }

  const points = joinSparklinePoints(line.amounts)

  return (
    <View style={looks.lineSlot}>
      <Svg
        accessibilityLabel={line.label}
        height={SPARKLINE_HEIGHT}
        width={SPARKLINE_WIDTH}
      >
        <Polyline
          fill="none"
          points={points}
          stroke={theme.primary}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={SPARKLINE_STROKE}
        />
      </Svg>
    </View>
  )
}

export function Metric({
  change,
  figure,
  label,
  line,
  mark,
  menu,
  style,
  entrance = 'rise',
}: MetricProps) {
  const shownMark = showMark(mark)
  const shownMenu = showMenu(menu)
  const shownChange = showChange(change)
  const shownLine = showSparkline(line)

  return (
    <Entrance preset={entrance} style={looks.frame}>
      <View style={[looks.card, style]}>
        {shownMark}

        <View style={looks.copy}>
          <View style={looks.labelLine}>
            <Text style={looks.label}>{label}</Text>
            {shownMenu}
          </View>

          <Text style={looks.figure}>{figure}</Text>
          {shownChange}
        </View>

        {shownLine}
      </View>
    </Entrance>
  )
}

const SPARKLINE_WIDTH = 96
const SPARKLINE_HEIGHT = 40
const CARD_BORDER_WIDTH = 1

const COPY_FLEX = 1

const looks = StyleSheet.create({
  frame: {
    width: '100%',
    maxWidth: 320,
  },
  card: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.dialogGap,
    width: '100%',
    maxWidth: 320,
    padding: theme.dialogPadding,
    borderWidth: CARD_BORDER_WIDTH,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  copy: {
    flexGrow: COPY_FLEX,
    flexShrink: COPY_FLEX,
    gap: theme.captionGap,
  },
  labelLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.actionGap,
  },
  label: {
    flexShrink: COPY_FLEX,
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  figure: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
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
  lineSlot: {
    width: SPARKLINE_WIDTH,
    height: SPARKLINE_HEIGHT,
    flexShrink: 0,
  },
})

function readPointX(index: number, lastIndex: number): number {
  const isSinglePoint = lastIndex == 0

  if (isSinglePoint) {
    return SPARKLINE_WIDTH / 2
  }

  const innerWidth = SPARKLINE_WIDTH - SPARKLINE_STROKE - SPARKLINE_STROKE
  const step = innerWidth / lastIndex
  const x = SPARKLINE_STROKE + index * step

  return x
}

function readPointY(amount: number, lowest: number, span: number): number {
  const isFlat = span == 0

  if (isFlat) {
    return SPARKLINE_HEIGHT / 2
  }

  const innerHeight = SPARKLINE_HEIGHT - SPARKLINE_STROKE - SPARKLINE_STROKE
  const rise = amount - lowest
  const portion = rise / span
  const fromBottom = portion * innerHeight
  const y = SPARKLINE_STROKE + innerHeight - fromBottom

  return y
}

function joinSparklinePoints(amounts: readonly number[]): string {
  const lowest = Math.min(...amounts)
  const highest = Math.max(...amounts)
  const span = highest - lowest
  const lastIndex = amounts.length - 1

  function readPoint(amount: number, index: number) {
    const x = readPointX(index, lastIndex)
    const y = readPointY(amount, lowest, span)

    return `${x},${y}`
  }

  const points = amounts.map(readPoint)

  return points.join(' ')
}

function pickChangeLook(trend: MetricTrend): TextStyle {
  switch (trend) {
    case 'positive':
      return looks.changePositive

    case 'negative':
      return looks.changeNegative
  }
}

const SPARKLINE_STROKE = 2

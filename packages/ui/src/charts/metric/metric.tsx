import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { FeaturedIcon } from '../../icons/featured-icon'
import { Entrance } from '../../motion/entrance/entrance'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '../../overlays/dropdown-menu/dropdown-menu'
import { Text } from '../../words-and-labels/text/text'
import {
  MetricChangeFade,
  MetricLineDrawing,
  MetricMenuItems,
  type MetricProps,
  MetricTrendMark,
  pickChangeLook,
} from './parts'

export type { MetricChartType } from './drawing'

const CARD_MAX_WIDTH = 320
const TREND_ARROW_SIZE = 16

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
  let shownMark = null
  let shownMenu = null
  let shownChange = null

  if (mark != null) {
    shownMark = (
      <FeaturedIcon size="sm" variant="light">
        <Text style={styles.markGlyph}>{mark}</Text>
      </FeaturedIcon>
    )
  }

  if (menu != null) {
    shownMenu = (
      <DropdownMenu>
        <DropdownMenuTrigger style={styles.overflow}>
          <Text style={styles.overflowLabel}>{menu.overflowLabel}</Text>
        </DropdownMenuTrigger>

        <DropdownMenuContent>
          <MetricMenuItems menu={menu} />
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  if (change != null) {
    const changeLook = pickChangeLook(change.trend, {
      positive: styles.changePositive,
      negative: styles.changeNegative,
    })

    shownChange = (
      <MetricChangeFade change={change}>
        <View style={styles.changeLine}>
          <MetricTrendMark size={TREND_ARROW_SIZE} trend={change.trend} />
          <Text style={changeLook}>{change.amount}</Text>
          <Text style={styles.comparison}>{change.comparison}</Text>
        </View>
      </MetricChangeFade>
    )
  }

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

        <MetricLineDrawing line={line} type={chartType} />
      </View>
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      maxWidth: CARD_MAX_WIDTH,
    },
    card: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
      width: '100%',
      maxWidth: CARD_MAX_WIDTH,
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

prepareStyles(createStyles)

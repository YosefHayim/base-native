import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { scrollsUpAndDown } from '../device/web-touches'
import {
  PriceRangeBars,
  PriceRangeFields,
  PriceRangeHandles,
  PriceRangeHeading,
  type PriceRangeProps,
  PriceRangeRoot,
  PriceRangeTrack,
} from './price-range-parts'

export { countInRange, type PriceRangeValue } from './price-range-rules'

export function PriceRange(settings: PriceRangeProps) {
  const styles = useStyles(createStyles)

  return (
    <PriceRangeRoot
      {...settings}
      frameStyle={styles.frame}
      handleSize={HANDLE_SIDE}
    >
      <PriceRangeHeading
        countStyle={styles.count}
        labelStyle={styles.label}
        style={styles.heading}
      />

      <PriceRangeTrack disabledStyle={styles.disabled} style={styles.touchArea}>
        <PriceRangeBars
          chosenBarsStyle={styles.chosenBars}
          chosenPartStyle={styles.chosenPart}
          chosenRailStyle={styles.chosenRail}
          height={BARS_HEIGHT}
          otherBarsStyle={styles.otherBars}
          railStyle={styles.rail}
          style={styles.plot}
        />

        <PriceRangeHandles style={styles.handle}>
          <View style={styles.grip} />
          <View style={styles.grip} />
        </PriceRangeHandles>
      </PriceRangeTrack>

      <PriceRangeFields dashStyle={styles.dash} style={styles.fields} />
    </PriceRangeRoot>
  )
}

const HANDLE_SIDE = 28
const RAIL_THICKNESS = 4
const BARS_HEIGHT = 72

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 12,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 12,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    count: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    touchArea: {
      height: BARS_HEIGHT + RAIL_THICKNESS / 2 + 22,
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    disabled: {
      opacity: design.disabledOpacity,
      cursor: 'auto',
    },
    plot: {
      position: 'absolute',
      top: 0,
      start: HANDLE_SIDE / 2,
      end: HANDLE_SIDE / 2,
      height: BARS_HEIGHT + RAIL_THICKNESS,
      pointerEvents: 'none',
    },
    // The bars outside the chosen range.
    otherBars: {
      opacity: 0.18,
    },
    rail: {
      position: 'absolute',
      top: BARS_HEIGHT,
      start: 0,
      end: 0,
      height: RAIL_THICKNESS,
      borderRadius: RAIL_THICKNESS / 2,
      backgroundColor: design.secondary,
    },
    chosenPart: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      overflow: 'hidden',
    },
    chosenBars: {
      position: 'absolute',
      top: 0,
      start: 0,
    },
    chosenRail: {
      position: 'absolute',
      top: BARS_HEIGHT,
      start: 0,
      end: 0,
      height: RAIL_THICKNESS,
      backgroundColor: design.primaryInk,
    },
    handle: {
      position: 'absolute',
      top: BARS_HEIGHT + RAIL_THICKNESS / 2 - HANDLE_SIDE / 2,
      start: 0,
      width: HANDLE_SIDE,
      height: HANDLE_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
      borderWidth: 1,
      borderColor: design.emptyControl,
      borderRadius: HANDLE_SIDE / 2,
      backgroundColor: design.background,
      boxShadow: '0 2px 6px rgba(0, 0, 0, 0.16)',
      pointerEvents: 'none',
    },
    // The two short lines on a handle.
    grip: {
      width: 1.5,
      height: 9,
      borderRadius: 1,
      backgroundColor: design.primaryInk,
    },
    fields: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 4,
    },
    dash: {
      width: 8,
      height: 1.5,
      borderRadius: 1,
      backgroundColor: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)

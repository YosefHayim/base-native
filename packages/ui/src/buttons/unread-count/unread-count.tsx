import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { UnreadCountMark, type UnreadCountProps } from './unread-count-parts'

export type { UnreadCountVariant } from './unread-count-parts'

export function UnreadCount(settings: UnreadCountProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  let plateColor = styles.alertPlate
  let labelColor = styles.alertLabel

  if (settings.variant == 'quiet') {
    plateColor = styles.quietPlate
    labelColor = styles.quietLabel
  }

  return (
    <UnreadCountMark
      {...settings}
      plateStyle={[styles.plate, plateColor]}
      longPlateStyle={styles.longPlate}
      dotLookStyle={[styles.dot, plateColor]}
      labelStyle={[styles.label, labelColor]}
      leavingLabelStyle={styles.leavingLabel}
      travel={design.switchHeight}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      alignItems: 'center',
      borderRadius: design.switchHeight,
      height: design.switchHeight,
      justifyContent: 'center',
      minWidth: design.switchHeight,
      overflow: 'hidden',
      paddingHorizontal: design.switchInset,
      pointerEvents: 'none',
    },
    longPlate: {
      paddingHorizontal: 5,
    },
    dot: {
      borderRadius: design.actionGap,
      height: design.actionGap,
      pointerEvents: 'none',
      width: design.actionGap,
    },
    alertPlate: {
      backgroundColor: design.destructive,
    },
    quietPlate: {
      backgroundColor: design.secondaryPressed,
    },
    label: {
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: design.switchHeight,
      textAlign: 'center',
      // Without it, 99+ reads +99 on a page from right to left.
      writingDirection: 'ltr',
    },
    leavingLabel: {
      end: 0,
      position: 'absolute',
      start: 0,
      top: 0,
    },
    alertLabel: {
      color: design.destructiveForeground,
    },
    quietLabel: {
      color: design.secondaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)

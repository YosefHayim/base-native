import { StyleSheet, View } from 'react-native'

import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { type TabsListVariant, UNDERLINE_WIDTH } from './marker'
import { OUTLINE_WIDTH, readTabCorner, TRAY_EDGE } from './open-tab'

interface StillMarkerProps {
  variant: TabsListVariant
  isInColumn: boolean
}

// The first picture, before the tabs are measured. A page that was built ahead
// of time shows it until its code runs.
export function StillMarker({ variant, isInColumn }: StillMarkerProps) {
  const styles = useStyles(createStyles)

  switch (variant) {
    case 'minimal':
      return null

    case 'line':
    case 'underline':
      return (
        <View
          style={[styles.underline, isInColumn && styles.underlineBesidePage]}
        />
      )

    case 'gray':
      return <View style={styles.plate} />

    case 'brand':
      return <View style={[styles.plate, styles.brandPlate]} />

    case 'default':
      return (
        <View
          style={[styles.openTab, isInColumn && styles.openTabBesidePage]}
        />
      )

    case 'border':
      return (
        <View
          style={[
            styles.openTab,
            styles.outline,
            isInColumn && styles.openTabBesidePage,
            isInColumn && styles.outlineBesidePage,
          ]}
        />
      )
  }
}

function createStyles(design: Design) {
  const tabCorner = readTabCorner(design)

  const styles = StyleSheet.create({
    underline: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 0,
      height: UNDERLINE_WIDTH,
      backgroundColor: design.foreground,
    },
    underlineBesidePage: {
      start: 'auto',
      top: 0,
      height: 'auto',
      width: UNDERLINE_WIDTH,
    },
    plate: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: design.secondary,
      borderRadius: design.radiusMedium,
    },
    brandPlate: {
      backgroundColor: design.primary,
    },
    openTab: {
      position: 'absolute',
      top: TRAY_EDGE,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: design.background,
      borderTopStartRadius: tabCorner,
      borderTopEndRadius: tabCorner,
    },
    openTabBesidePage: {
      top: 0,
      start: TRAY_EDGE,
      borderTopEndRadius: 0,
      borderBottomStartRadius: tabCorner,
    },
    outline: {
      borderColor: design.foreground,
      borderTopWidth: OUTLINE_WIDTH,
      borderStartWidth: OUTLINE_WIDTH,
      borderEndWidth: OUTLINE_WIDTH,
    },
    outlineBesidePage: {
      borderEndWidth: 0,
      borderBottomWidth: OUTLINE_WIDTH,
    },
  })

  return styles
}

prepareStyles(createStyles)

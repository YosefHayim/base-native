import { StyleSheet, View } from 'react-native'

import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import {
  OUTLINE_WIDTH,
  readTabCorner,
  type TabsListVariant,
  TRAY_EDGE,
  UNDERLINE_WIDTH,
} from './tabs-marker'

interface StillMarkerProps {
  variant: TabsListVariant
  isInColumn: boolean
}

// The first picture, before the tabs are measured. A page that was built ahead
// of time shows it until its code runs.
export function StillMarker({ variant, isInColumn }: StillMarkerProps) {
  const looks = useLooks(describeLooks)

  switch (variant) {
    case 'minimal':
      return null

    case 'line':
    case 'underline':
      return (
        <View
          style={[looks.underline, isInColumn && looks.underlineBesidePage]}
        />
      )

    case 'gray':
      return <View style={looks.plate} />

    case 'brand':
      return <View style={[looks.plate, looks.brandPlate]} />

    case 'default':
      return (
        <View style={[looks.openTab, isInColumn && looks.openTabBesidePage]} />
      )

    case 'border':
      return (
        <View
          style={[
            looks.openTab,
            looks.outline,
            isInColumn && looks.openTabBesidePage,
            isInColumn && looks.outlineBesidePage,
          ]}
        />
      )
  }
}

function describeLooks(design: Design) {
  const tabCorner = readTabCorner(design)

  const looks = StyleSheet.create({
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
      backgroundColor: design.transparent,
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

  return looks
}

prepareLooks(describeLooks)

import { StyleSheet, View } from 'react-native'

import { UnreadCount } from '../../buttons/unread-count/unread-count'
import type { ColorToken } from '../../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Icon } from '../../icons/icon/icon'
import { Text } from '../../words-and-labels/text/text'
import { type TabBarProps, TabBarRow, type TabBarTabPlace } from './parts'

export type { TabBarTab } from './parts'

export function TabBar({ style, ...settings }: TabBarProps) {
  const styles = useStyles(createStyles)

  return (
    <TabBarRow
      {...settings}
      style={[styles.frame, style]}
      barStyle={styles.bar}
      tabStyle={styles.tab}
      pressedStyle={styles.tabPressed}
      markerStyle={styles.marker}
      markerLaneStyle={styles.markerLane}
      renderFace={function showFace(place) {
        return <TabBarTabFace {...place} />
      }}
    />
  )
}

// What a tab shows: its icon, its count or dot, and its name.
function TabBarTabFace({ tab, isActive, isLast }: TabBarTabPlace) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  let iconColor: ColorToken = 'mutedForeground'

  if (isActive) {
    iconColor = 'foreground'
  }

  return (
    <>
      <View style={styles.iconSeat}>
        <View style={styles.iconGlyph}>
          <Icon
            color={iconColor}
            height={design.controlHeightExtraSmall}
            name={tab.icon}
            width={design.controlHeightExtraSmall}
          />
          <UnreadCount
            count={tab.count ?? null}
            dotStyle={styles.dotPlace}
            hasDot={tab.hasDot ?? false}
            style={[styles.countPlace, isLast && styles.lastCountPlace]}
          />
        </View>
      </View>
      <Text
        numberOfLines={1}
        style={[styles.label, isActive && styles.labelActive]}
      >
        {tab.label}
      </Text>
    </>
  )
}

const MARKER_WIDTH = 56

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      width: '100%',
    },
    bar: {
      alignItems: 'stretch',
      backgroundColor: design.background,
      borderTopColor: design.border,
      borderTopWidth: 1,
      flexDirection: 'row',
      paddingBottom: design.actionGap,
      width: '100%',
    },
    tab: {
      alignItems: 'center',
      flex: 1,
      gap: design.captionGap,
      justifyContent: 'center',
      paddingBottom: design.captionGap,
      paddingTop: design.actionGap,
    },
    tabPressed: {
      opacity: 0.6,
    },
    iconSeat: {
      alignItems: 'center',
      height: design.controlHeight,
      justifyContent: 'center',
      position: 'relative',
      width: design.controlHeight,
    },
    iconGlyph: {
      alignItems: 'center',
      height: design.controlHeightExtraSmall,
      justifyContent: 'center',
      position: 'relative',
      width: design.controlHeightExtraSmall,
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    labelActive: {
      color: design.foreground,
      fontWeight: '600',
    },
    countPlace: {
      position: 'absolute',
      // Held at the side that touches the icon, so a longer number grows away
      // from it and the icon stays readable.
      start:
        design.controlHeightExtraSmall +
        design.fieldPaddingHorizontal -
        design.switchHeight,
      top: -design.actionGap,
      zIndex: 1,
    },
    // The last tab ends at the screen's edge, so there a longer number grows
    // over the icon.
    lastCountPlace: {
      end: -design.fieldPaddingHorizontal,
      start: 'auto',
    },
    dotPlace: {
      end: 'auto',
      start:
        design.controlHeightExtraSmall + design.switchInset - design.actionGap,
      top: -design.switchInset,
    },
    // The pill behind the open tab.
    marker: {
      backgroundColor: design.secondary,
      borderRadius: design.controlHeightSmall,
      height: design.controlHeightSmall,
      width: MARKER_WIDTH,
    },
    markerLane: {
      height: design.controlHeightSmall,
      // Centers the pill on the icon seat, which sits below the tab's top padding.
      top:
        design.actionGap +
        (design.controlHeight - design.controlHeightSmall) / 2,
    },
  })

  return styles
}

prepareStyles(createStyles)

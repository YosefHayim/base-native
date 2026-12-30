import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { ChevronLeftIcon } from '../icons/single/chevron-left-glyph'
import { Text } from '../words-and-labels/text'
import {
  NavBarBack,
  NavBarControl,
  NavBarFrame,
  type NavBarProps,
  NavBarTitle,
  NavBarTrailing,
} from './nav-bar-parts'

export { NavBarLargeTitle, useLargeTitle } from './nav-bar-large-title'
export {
  type NavBarLayout,
  type NavBarTitlePlace,
  pickNavBarLayout,
} from './nav-bar-parts'

export function NavBar({
  title,
  backLabel = null,
  trailingLabel = null,
  onBackPress = null,
  onTrailingPress = null,
  largeTitle,
  style,
  entrance,
}: NavBarProps) {
  const styles = useStyles(createStyles)

  return (
    <NavBarFrame
      backLabel={backLabel}
      trailingLabel={trailingLabel}
      entrance={entrance}
      endWidth={END_WIDTH}
      style={[styles.bar, largeTitle != null && styles.clearLine, style]}
    >
      <NavBarBack label={backLabel} style={styles.leading}>
        <NavBarControl
          onPress={onBackPress}
          style={styles.control}
          washStyle={styles.wash}
        >
          <ChevronLeftIcon width={16} />
          <Text numberOfLines={1} style={styles.controlLabel}>
            {backLabel}
          </Text>
        </NavBarControl>
      </NavBarBack>

      <NavBarTitle
        title={title}
        largeTitle={largeTitle}
        style={styles.title}
        lineStyle={styles.line}
      />

      <NavBarTrailing label={trailingLabel} style={styles.trailing}>
        <NavBarControl
          onPress={onTrailingPress}
          style={styles.control}
          washStyle={styles.wash}
        >
          <Text numberOfLines={1} style={styles.controlLabel}>
            {trailingLabel}
          </Text>
        </NavBarControl>
      </NavBarTrailing>
    </NavBarFrame>
  )
}

// A phone screen bar is taller than a button.
const BAR_HEIGHT = 44

// The most room one end may take.
const END_WIDTH = 112

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bar: {
      alignSelf: 'stretch',
      width: '100%',
      height: BAR_HEIGHT,
      backgroundColor: design.background,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    clearLine: {
      borderBottomColor: design.transparent,
    },
    line: {
      position: 'absolute',
      bottom: -1,
      left: 0,
      right: 0,
      height: 1,
      backgroundColor: design.border,
    },
    leading: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      maxWidth: END_WIDTH,
      justifyContent: 'center',
      alignItems: 'flex-start',
      paddingLeft: design.buttonPaddingSmall,
    },
    trailing: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      right: 0,
      maxWidth: END_WIDTH,
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingRight: design.buttonPaddingSmall,
    },
    title: {
      position: 'absolute',
      top: 0,
      height: BAR_HEIGHT,
      lineHeight: BAR_HEIGHT,
      textAlign: 'center',
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    control: {
      minHeight: design.controlHeightSmall,
      maxWidth: END_WIDTH,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.actionGap,
      borderRadius: design.radiusMedium,
    },
    wash: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: design.accent,
      borderRadius: design.radiusMedium,
    },
    controlLabel: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)

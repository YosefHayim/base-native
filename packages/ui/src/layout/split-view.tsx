import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import {
  type SplitViewBackBarProps,
  SplitViewBox,
  type SplitViewEmptyProps,
  type SplitViewProps,
} from './split-view-parts'

export { useSplitView } from './split-view-parts'

export function SplitView(settings: SplitViewProps) {
  const styles = useStyles(createStyles)

  return (
    <SplitViewBox
      {...settings}
      BackBar={BackBar}
      Empty={Empty}
      barHeight={BAR_HEIGHT}
      frameStyle={styles.frame}
      paneStyle={styles.pane}
      stackedDetailStyle={styles.stackedDetail}
      shadeStyle={styles.shade}
      lineStyle={styles.firstLine}
    />
  )
}

// The way back to the list, where only the detail is on the screen.
function BackBar({ label, text, arrow, onPress }: SplitViewBackBarProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [styles.back, pressed && styles.pressed]
  }

  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        style={pickButtonLook}
        onPress={onPress}
      >
        <Icon
          color={design.foreground}
          height={BACK_ARROW_SIZE}
          name={arrow}
          width={BACK_ARROW_SIZE}
        />
        <Text numberOfLines={1} style={styles.backWords}>
          {text}
        </Text>
      </Pressable>
    </View>
  )
}

// Beside the list while nothing is chosen, when the app gives nothing of its own.
function Empty({ text }: SplitViewEmptyProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.empty}>
      <Text style={styles.emptyWords}>{text}</Text>
    </View>
  )
}

const BAR_HEIGHT = 52
const BACK_ARROW_SIZE = 22

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Fills a screen, and still takes a height from outside.
    frame: {
      flexGrow: 1,
      flexShrink: 1,
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    // The list and the detail.
    pane: {
      backgroundColor: design.background,
    },
    // The line between the two, before the view is measured.
    firstLine: {
      width: 1,
      backgroundColor: design.border,
    },
    // The detail when it slides over the list. In the dark a shadow is hard to
    // see, so a hair of light marks the side.
    stackedDetail: {
      borderStartWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
      boxShadow: design.sheetShadow,
    },
    // Darkens the list under it.
    shade: {
      backgroundColor: design.scrim,
    },
    bar: {
      height: BAR_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    back: {
      minHeight: 44,
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      paddingEnd: 12,
      borderRadius: design.radiusMedium,
    },
    pressed: {
      opacity: 0.55,
    },
    backWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
    },
    empty: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    emptyWords: {
      color: design.mutedForeground,
      fontSize: design.bodySize,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)

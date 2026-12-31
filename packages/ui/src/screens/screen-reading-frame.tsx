import type { ReactNode } from 'react'
import {
  Animated,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design/design'
import { TOUCH_SIDE } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Icon, type IconName } from '../icons/icon/icon'
import type { ScreenInsets } from './screen-insets'
import type { ReadingPlace } from './use-reading-place'

interface ScreenReadingFrameProps {
  place: ReadingPlace
  children: ReactNode
  // Stands in the middle of the bar and says where someone is.
  whereAmI?: ReactNode
  // Stands at the end of the bar.
  action?: ReactNode
  // Lies over the text, right under the bar.
  panel?: ReactNode
  footer?: ReactNode
  backLabel: string
  onBack?: (() => void) | undefined
  insets: ScreenInsets
  style?: StyleProp<ViewStyle>
}

// The screen around a long text. The line under the bar fills while someone reads.
export function ScreenReadingFrame({
  place,
  children,
  whereAmI,
  action,
  panel,
  footer,
  backLabel,
  onBack,
  insets,
  style,
}: ScreenReadingFrameProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  let backArrow: IconName = 'chevron-left'

  if (isRightToLeft) {
    backArrow = 'chevron-right'
  }

  const { scroller, page, readShare, measureParts, followScroll } = place

  const readWidth = readShare.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  })

  let bottomRoom = insets.bottom

  if (footer != null) {
    bottomRoom = 0
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }, style]}>
      <View style={styles.bar}>
        <View style={styles.barSide}>
          {onBack != null && (
            <Pressable
              accessibilityLabel={backLabel}
              accessibilityRole="button"
              style={styles.back}
              onPress={onBack}
            >
              <Icon
                color={design.foreground}
                height={24}
                name={backArrow}
                width={24}
              />
            </Pressable>
          )}
        </View>

        <View style={styles.barMiddle}>{whereAmI}</View>
        <View style={[styles.barSide, styles.barEnd]}>{action}</View>
      </View>

      <View style={styles.track}>
        <Animated.View style={[styles.read, { width: readWidth }]} />
      </View>

      <View style={styles.room}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: bottomRoom }}
          ref={scroller}
          scrollEventThrottle={16}
          onContentSizeChange={measureParts}
          onScroll={followScroll}
        >
          <View ref={page} style={styles.page}>
            {children}
          </View>
        </ScrollView>

        {panel}
      </View>

      {footer != null && (
        <View
          style={[styles.footer, { paddingBottom: insets.bottom + FOOTER_GAP }]}
        >
          <View style={styles.footerInside}>{footer}</View>
        </View>
      )}
    </View>
  )
}

const FOOTER_GAP = 16
const WIDEST_TEXT = 560

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: design.background,
    },
    bar: {
      height: 52,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    barSide: {
      minWidth: TOUCH_SIDE,
      flexDirection: 'row',
    },
    barEnd: {
      justifyContent: 'flex-end',
    },
    barMiddle: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
    },
    back: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    track: {
      height: 2,
      backgroundColor: design.accent,
    },
    read: {
      height: 2,
      backgroundColor: design.primaryInk,
    },
    room: {
      flex: 1,
    },
    page: {
      width: '100%',
      maxWidth: WIDEST_TEXT,
      alignSelf: 'center',
      paddingTop: 24,
      paddingBottom: 32,
      paddingHorizontal: 24,
    },
    footer: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
      paddingTop: 12,
      paddingHorizontal: 24,
    },
    footerInside: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      gap: 10,
    },
  })

  return styles
}

prepareStyles(createStyles)

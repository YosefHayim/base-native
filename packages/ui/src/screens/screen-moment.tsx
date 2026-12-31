import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  type TextStyle,
  useWindowDimensions,
  View,
} from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Text } from '../words-and-labels/text/text'

interface ScreenMomentProps {
  // Small for a moment in a screen that already has its own large title.
  size?: 'large' | 'small'
  title?: string | undefined
  line?: string | undefined
  // Stands above the title: a drawing, a sign or a face.
  picture?: ReactNode
  // Belongs to the words, such as the facts or a number for support.
  children?: ReactNode
  // Stands at the bottom of the room: the way on.
  footer?: ReactNode
  // For words that grow while somebody reads. False before they grow and true
  // from then on, so the title keeps its place and the rest grows downwards.
  keepsPlace?: boolean | undefined
  // Width and height in one text. When it changes, somebody turned the phone or
  // pulled the window, and the place that was kept no longer fits.
  screenSize?: string
  // Stands right above the footer for a short while, such as a way to undo. The
  // words don't move when it comes or goes.
  notice?: ReactNode
}

// React Native's own types don't know textWrap.
interface BalancedStyle extends TextStyle {
  textWrap: 'balance'
}

const balanced: BalancedStyle = { textWrap: 'balance' }
const balancedInBrowser: TextStyle = balanced

// Empty, offline, failed or done. The words stand in the middle of the free
// room, wherever this stands. Its parent has to give that room: flexGrow in a
// ScrollView, so a moment that is taller starts at the top and scrolls.
export function ScreenMoment({
  size = 'large',
  title,
  line,
  picture,
  children,
  footer,
  keepsPlace,
  screenSize,
  notice,
}: ScreenMomentProps) {
  const styles = useStyles(createStyles)
  const { fontScale } = useWindowDimensions()
  const [firstRoomAbove, setFirstRoomAbove] = useState<number | null>(null)
  const [knownScreenSize, setKnownScreenSize] = useState(screenSize)
  const isPlaceKept = keepsPlace == true && firstRoomAbove != null
  // A screen without a way on passes false.
  const hasFooter = footer != null && footer != false
  const isSmall = size == 'small'
  const isWeb = Platform.OS == 'web'
  // Larger letters need wider lines, or every word gets its own.
  const wordsWidth = { maxWidth: WIDEST_WORDS * fontScale }

  if (knownScreenSize != screenSize) {
    setKnownScreenSize(screenSize)

    if (isPlaceKept) {
      setFirstRoomAbove(null)
    }
  }

  function rememberRoomAbove({ nativeEvent }: LayoutChangeEvent) {
    if (keepsPlace != null && isPlaceKept == false) {
      setFirstRoomAbove(nativeEvent.layout.height)
    }
  }

  return (
    <View style={styles.room}>
      <View
        style={[
          styles.roomAbove,
          isPlaceKept && [styles.keptRoomAbove, { maxHeight: firstRoomAbove }],
        ]}
        onLayout={rememberRoomAbove}
      />

      <View style={[styles.moment, isSmall && styles.smallMoment]}>
        {picture != null && <View style={styles.picture}>{picture}</View>}

        {title != null && (
          <View style={[styles.words, wordsWidth]}>
            <Text
              accessibilityRole="header"
              style={[
                styles.title,
                isSmall && styles.smallTitle,
                isWeb && balancedInBrowser,
              ]}
              textBreakStrategy="balanced"
            >
              {title}
            </Text>
            {line != null && (
              <Text
                style={[styles.line, isWeb && balancedInBrowser]}
                textBreakStrategy="balanced"
              >
                {line}
              </Text>
            )}
          </View>
        )}

        {children}
      </View>

      <View
        style={[
          styles.roomBelow,
          isPlaceKept && styles.wholeRoomBelow,
          notice != null && { minHeight: HIGHEST_NOTICE * fontScale },
        ]}
      >
        {notice}
      </View>

      {hasFooter && <View style={styles.footer}>{footer}</View>}
    </View>
  )
}

const WIDEST_WORDS = 300
const WIDEST_FOOTER = 440
// A bar with two lines of words, and a little room above it.
const HIGHEST_NOTICE = 64

// The exact middle looks too low. With these two, the group stands about 4 to
// 6 % of the room higher, and less when it fills the room.
const SHARE_ABOVE = 0.435
const SHARE_BELOW = 0.565

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    room: {
      flexGrow: 1,
      width: '100%',
    },
    roomAbove: {
      flexGrow: SHARE_ABOVE,
    },
    roomBelow: {
      flexBasis: 0,
      flexGrow: SHARE_BELOW,
      justifyContent: 'flex-end',
    },
    // Takes the free room up to the height it had, and never more than there is.
    keptRoomAbove: {
      flexGrow: 1000,
    },
    wholeRoomBelow: {
      flexGrow: 1,
    },
    moment: {
      gap: 24,
    },
    smallMoment: {
      gap: 16,
    },
    picture: {
      alignItems: 'center',
    },
    words: {
      alignSelf: 'center',
      gap: 8,
    },
    title: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
      textAlign: 'center',
    },
    smallTitle: {
      fontSize: 20,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 27,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
      textAlign: 'center',
    },
    footer: {
      width: '100%',
      maxWidth: WIDEST_FOOTER,
      alignSelf: 'center',
      gap: 12,
      paddingTop: 24,
    },
  })

  return styles
}

prepareStyles(createStyles)

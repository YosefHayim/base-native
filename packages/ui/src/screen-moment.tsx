import type { ReactNode } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Text } from './text'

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
}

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
}: ScreenMomentProps) {
  const looks = useLooks(describeLooks)
  const { fontScale } = useWindowDimensions()
  const isSmall = size == 'small'
  // Larger letters need wider lines, or every word gets its own.
  const wordsWidth = { maxWidth: WIDEST_WORDS * fontScale }

  return (
    <View style={looks.room}>
      <View style={looks.roomAbove} />

      <View style={[looks.moment, isSmall && looks.smallMoment]}>
        {picture != null && <View style={looks.picture}>{picture}</View>}

        {title != null && (
          <View style={[looks.words, wordsWidth]}>
            <Text
              accessibilityRole="header"
              style={[looks.title, isSmall && looks.smallTitle]}
            >
              {title}
            </Text>
            {line != null && <Text style={looks.line}>{line}</Text>}
          </View>
        )}

        {children}
      </View>

      <View style={looks.roomBelow} />

      {footer != null && <View style={looks.footer}>{footer}</View>}
    </View>
  )
}

const WIDEST_WORDS = 300
const WIDEST_FOOTER = 440

// The exact middle looks too low. With these two, the group stands about 4 to
// 6 % of the room higher, and less when it fills the room.
const SHARE_ABOVE = 0.435
const SHARE_BELOW = 0.565

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    room: {
      flexGrow: 1,
      width: '100%',
    },
    roomAbove: {
      flexGrow: SHARE_ABOVE,
    },
    roomBelow: {
      flexGrow: SHARE_BELOW,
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

  return looks
}

prepareLooks(describeLooks)

import type { ReactNode } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { drawInsideRing } from '../design/inside-ring'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  usePageTurning,
  usePictureFit,
  useWelcomeTurns,
  type WelcomePage,
  type WelcomeTurns,
} from './welcome-pages-parts'

export type { WelcomePage, WelcomeTurns } from './welcome-pages-parts'
export { useWelcomeTurns } from './welcome-pages-parts'

interface WelcomePagesProps {
  pages: readonly WelcomePage[]
  // Only to share the turning with a page line: useWelcomeTurns(pages.length).
  turns?: WelcomeTurns | undefined
  style?: StyleProp<ViewStyle>
}

// The pages a person swipes through, each with a picture above its words.
export function WelcomePages({
  pages,
  turns: passedTurns,
  style,
}: WelcomePagesProps) {
  const styles = useStyles(createStyles)
  const ownTurns = useWelcomeTurns(pages.length)
  const turns = passedTurns ?? ownTurns

  if (pages.length == 0) {
    return null
  }

  return (
    <Animated.ScrollView
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      style={[styles.pages, style]}
      {...turns.scrollerSettings}
    >
      {pages.map(function showPage(page, place) {
        return <Page key={page.title} page={page} place={place} turns={turns} />
      })}
    </Animated.ScrollView>
  )
}

interface PageProps {
  page: WelcomePage
  place: number
  turns: WelcomeTurns
}

function Page({ page, place, turns }: PageProps) {
  const styles = useStyles(createStyles)
  const { wordsLook, pageSettings } = usePageTurning({
    place,
    turns,
    wordsTravel: WORDS_TRAVEL,
  })

  return (
    <Pressable
      style={[styles.page, { width: turns.pageWidth }]}
      {...pageSettings}
    >
      <PictureRoom>{page.picture}</PictureRoom>

      <Animated.View style={[styles.words, wordsLook]}>
        <Text accessibilityRole="header" style={styles.title}>
          {page.title}
        </Text>
        {page.line != null && <Text style={styles.line}>{page.line}</Text>}
      </Animated.View>
    </Pressable>
  )
}

interface PictureRoomProps {
  children: ReactNode
}

function PictureRoom({ children }: PictureRoomProps) {
  const styles = useStyles(createStyles)
  const { scale, rememberRoom, rememberPicture } = usePictureFit()

  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={styles.picture}
      onLayout={rememberRoom}
    >
      <View
        style={[styles.wholePicture, { transform: [{ scale }] }]}
        onLayout={rememberPicture}
      >
        {children}
      </View>
    </View>
  )
}

const SIDE_GAP = 24
const WIDEST_CONTENT = 440
// How far behind the picture the words come in.
const WORDS_TRAVEL = 96

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    pages: {
      flex: 1,
    },
    page: {
      // Pulling with a mouse would mark the words.
      userSelect: 'none',
      gap: 28,
      paddingTop: 12,
      paddingBottom: 28,
      ...drawInsideRing(design.radiusExtraLarge, 2),
    },
    picture: {
      flex: 1,
      justifyContent: 'center',
    },
    wholePicture: {
      flexShrink: 0,
      alignItems: 'center',
    },
    words: {
      width: '100%',
      maxWidth: WIDEST_CONTENT,
      alignSelf: 'center',
      gap: 10,
      paddingHorizontal: SIDE_GAP,
    },
    title: {
      color: design.foreground,
      fontSize: 34,
      fontWeight: '700',
      letterSpacing: -1,
      lineHeight: 39,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 17,
      lineHeight: 24,
    },
  })

  return styles
}

prepareStyles(createStyles)

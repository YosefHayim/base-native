import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import { ScreenButton } from './screen-button'
import { NO_INSETS, type ScreenInsets } from './screen-insets'

export interface WelcomePage {
  title: string
  line?: string
  picture?: ReactNode
}

export interface WelcomeWords {
  start: string
  signIn: string
  // {now} and {all} become numbers. Only a screen reader says it.
  progress: string
}

const englishWords = {
  start: 'Get started',
  signIn: 'I already have an account',
  // Only heard, with a screen reader.
  progress: 'Page {now} of {all}',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    welcomeScreen: WelcomeWords
  }
}

interface WelcomeScreenProps {
  // One to four. Both buttons are there from the first one.
  pages: readonly WelcomePage[]
  words?: Partial<WelcomeWords>
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onStart: () => void
  onSignIn?: (() => void) | undefined
}

export function WelcomeScreen({
  pages,
  words: passedWords,
  insets = NO_INSETS,
  style,
  onStart,
  onSignIn,
}: WelcomeScreenProps) {
  const words = useWords('welcomeScreen', englishWords, passedWords)
  const styles = useStyles(createStyles)
  const windowSize = useWindowDimensions()
  // A page that is built ahead of time doesn't know the window yet.
  const [pageWidth, setPageWidth] = useState(Math.max(windowSize.width, 1))
  const [shownPlace, setShownPlace] = useState(0)
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const pageScroller = useRef<ScrollViewInstance>(null)
  const placeWhenHidden = useRef<number | null>(null)

  const firstOffset = readPageOffset(0)
  const offsetPerPage = readPageOffset(1) - firstOffset

  const scrolled = useAnimatedValue(firstOffset)

  const turned = Animated.divide(
    Animated.subtract(scrolled, firstOffset),
    offsetPerPage,
  )

  let wordsTravel = WORDS_TRAVEL
  let opacityOfOtherWords = 0

  if (isRightToLeft) {
    wordsTravel = -WORDS_TRAVEL
  }

  if (isMotionReduced) {
    wordsTravel = 0
    // The next page is there at once, and its words must be there with it.
    opacityOfOtherWords = 1
  }

  useEffect(
    function followFinger() {
      const listener = scrolled.addListener(function readPlace({ value }) {
        const turnedPages = (value - firstOffset) / offsetPerPage

        setShownPlace(Math.round(turnedPages))
      })

      return function stopFollowing() {
        scrolled.removeListener(listener)
      }
    },
    [firstOffset, offsetPerPage, scrolled],
  )

  // From right to left, a browser counts below zero, and a phone starts at the
  // far end.
  function readPageOffset(place: number): number {
    if (isRightToLeft == false) {
      return place * pageWidth
    }

    if (Platform.OS == 'web') {
      return -place * pageWidth
    }

    return (pages.length - 1 - place) * pageWidth
  }

  function rememberWidth({ nativeEvent }: LayoutChangeEvent) {
    const { width } = nativeEvent.layout

    // A browser measures a hidden screen as nothing at all, and reads the end
    // of a slide on it as the first page.
    if (width == 0) {
      placeWhenHidden.current = shownPlace
      return
    }

    setPageWidth(width)

    if (placeWhenHidden.current != null) {
      scrolled.setValue(readPageOffset(placeWhenHidden.current))
      placeWhenHidden.current = null
    }
  }

  function turnTo(place: number) {
    if (place < 0 || place >= pages.length) {
      return
    }

    pageScroller.current?.scrollTo({
      x: readPageOffset(place),
      animated: isMotionReduced == false,
    })
  }

  function turnWithArrows(event: KeyDownEvent) {
    const { key } = event.nativeEvent
    let nextKey = 'ArrowRight'
    let backKey = 'ArrowLeft'

    if (isRightToLeft) {
      nextKey = 'ArrowLeft'
      backKey = 'ArrowRight'
    }

    if (key == nextKey) {
      event.preventDefault()
      turnTo(shownPlace + 1)
    }

    if (key == backKey) {
      event.preventDefault()
      turnTo(shownPlace - 1)
    }
  }

  return (
    <View
      style={[styles.screen, { paddingTop: insets.top }, style]}
      onKeyDown={turnWithArrows}
    >
      <Animated.ScrollView
        horizontal
        pagingEnabled
        ref={pageScroller}
        scrollEnabled={pages.length > 1}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        style={styles.pages}
        onLayout={rememberWidth}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrolled } } }],
          { useNativeDriver: canUseNativeDriver() },
        )}
      >
        {pages.map(function showPage(page, place) {
          return (
            <Page
              key={page.title}
              page={page}
              place={place}
              turned={turned}
              width={pageWidth}
              opacityOfOtherWords={opacityOfOtherWords}
              wordsTravel={wordsTravel}
              onTurnTo={turnTo}
            />
          )
        })}
      </Animated.ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        {pages.length > 1 && (
          <TurnLine
            label={words.progress}
            pageCount={pages.length}
            place={shownPlace}
            turned={turned}
            onTurnTo={turnTo}
          />
        )}

        <ScreenButton label={words.start} onPress={onStart} />

        {onSignIn != null && (
          <ScreenButton
            label={words.signIn}
            variant="quiet"
            onPress={onSignIn}
          />
        )}
      </View>
    </View>
  )
}

interface PageProps {
  page: WelcomePage
  place: number
  width: number
  // How many pages were turned, with every step in between.
  turned: Animated.AnimatedDivision
  // The words of every page but the one in sight.
  opacityOfOtherWords: number
  wordsTravel: number
  onTurnTo: (place: number) => void
}

// The picture stays under the finger. The words come a little later.
function Page({
  page,
  place,
  width,
  turned,
  opacityOfOtherWords,
  wordsTravel,
  onTurnTo,
}: PageProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const pressedAt = useRef(0)

  // onPressIn comes a moment late, and a quick pull is over by then. False
  // leaves the press itself to the Pressable.
  function rememberPress({ nativeEvent }: GestureResponderEvent) {
    pressedAt.current = nativeEvent.pageX
    return false
  }

  // A mouse can't swipe: a press turns on, a pull turns the way it goes.
  function turnWithMouse({ nativeEvent }: GestureResponderEvent) {
    let pulled = nativeEvent.pageX - pressedAt.current

    if (isRightToLeft) {
      pulled = -pulled
    }

    if (pulled > SMALLEST_PULL) {
      onTurnTo(place - 1)
      return
    }

    onTurnTo(place + 1)
  }

  const wordsLook = {
    opacity: turned.interpolate({
      inputRange: [place - 0.7, place, place + 0.7],
      outputRange: [opacityOfOtherWords, 1, opacityOfOtherWords],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        translateX: turned.interpolate({
          inputRange: [place - 1, place, place + 1],
          outputRange: [wordsTravel, 0, -wordsTravel],
        }),
      },
    ],
  }

  return (
    <Pressable
      accessible={false}
      focusable={false}
      style={[styles.page, { width }]}
      onPress={turnWithMouse}
      onStartShouldSetResponderCapture={rememberPress}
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

// The words come first on a small phone, so a tall picture gets smaller there.
function PictureRoom({ children }: PictureRoomProps) {
  const styles = useStyles(createStyles)
  const [roomHeight, setRoomHeight] = useState(0)
  const [pictureHeight, setPictureHeight] = useState(0)
  let scale = 1

  if (pictureHeight > roomHeight) {
    scale = roomHeight / pictureHeight
  }

  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={styles.picture}
      onLayout={function rememberRoom({ nativeEvent }) {
        setRoomHeight(nativeEvent.layout.height)
      }}
    >
      <View
        style={[styles.wholePicture, { transform: [{ scale }] }]}
        onLayout={function rememberPicture({ nativeEvent }) {
          setPictureHeight(nativeEvent.layout.height)
        }}
      >
        {children}
      </View>
    </View>
  )
}

interface TurnLineProps {
  label: string
  place: number
  pageCount: number
  turned: Animated.AnimatedDivision
  onTurnTo: (place: number) => void
}

// Fills with the finger. A screen reader turns the pages with it too.
function TurnLine({
  label,
  place,
  pageCount,
  turned,
  onTurnTo,
}: TurnLineProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const spokenLabel = label
    .split('{now}')
    .join(String(place + 1))
    .split('{all}')
    .join(String(pageCount))

  // A width can't follow the finger outside JavaScript. A scale can.
  const filledLook = {
    transform: [
      {
        scaleX: turned.interpolate({
          inputRange: [0, pageCount - 1],
          outputRange: [1 / pageCount, 1],
          extrapolate: 'clamp',
        }),
      },
    ],
  }

  function turnWithReader({ nativeEvent }: AccessibilityActionEvent) {
    if (nativeEvent.actionName == 'increment') {
      onTurnTo(place + 1)
    }

    if (nativeEvent.actionName == 'decrement') {
      onTurnTo(place - 1)
    }
  }

  return (
    <View
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      accessibilityLabel={spokenLabel}
      accessibilityRole="adjustable"
      aria-valuemin={1}
      aria-valuemax={pageCount}
      aria-valuenow={place + 1}
      accessible
      style={styles.turnLine}
      onAccessibilityAction={turnWithReader}
    >
      <Animated.View
        style={[
          styles.filledLine,
          isRightToLeft && styles.filledFromRight,
          filledLook,
        ]}
      />
    </View>
  )
}

// A shorter move of the mouse is a press.
const SMALLEST_PULL = 24
const SIDE_GAP = 24
const WIDEST_CONTENT = 440
// How far behind the picture the words come in.
const WORDS_TRAVEL = 96

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: design.background,
    },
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
    footer: {
      width: '100%',
      maxWidth: WIDEST_CONTENT,
      alignSelf: 'center',
      gap: 4,
      paddingHorizontal: SIDE_GAP,
    },
    turnLine: {
      height: 3,
      marginBottom: 24,
      overflow: 'hidden',
      borderRadius: 1.5,
      backgroundColor: design.border,
    },
    filledLine: {
      flex: 1,
      borderRadius: 1.5,
      backgroundColor: design.primary,
      transformOrigin: 'left center',
    },
    filledFromRight: {
      transformOrigin: 'right center',
    },
  })

  return styles
}

prepareStyles(createStyles)

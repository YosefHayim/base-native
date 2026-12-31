import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type ScrollViewInstance,
  useWindowDimensions,
} from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'

export interface WelcomePage {
  title: string
  line?: string
  picture?: ReactNode
}

// A shorter move of the mouse is a press.
const SMALLEST_PULL = 24

// Where the pages stand, and how to turn them. The pages and the line under
// them share it.
export function useWelcomeTurns(pageCount: number) {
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

  // How many pages were turned, with every step in between.
  const turned = Animated.divide(
    Animated.subtract(scrolled, firstOffset),
    offsetPerPage,
  )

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

    return (pageCount - 1 - place) * pageWidth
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
    if (place < 0 || place >= pageCount) {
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

  // What the list of pages needs to follow the finger.
  const scrollerSettings = {
    ref: pageScroller,
    scrollEnabled: pageCount > 1,
    scrollEventThrottle: 16,
    onLayout: rememberWidth,
    onScroll: Animated.event(
      [{ nativeEvent: { contentOffset: { x: scrolled } } }],
      { useNativeDriver: canUseNativeDriver() },
    ),
  }

  return {
    shownPlace,
    turned,
    pageWidth,
    turnTo,
    turnWithArrows,
    scrollerSettings,
  }
}

export type WelcomeTurns = ReturnType<typeof useWelcomeTurns>

interface PageTurningOptions {
  place: number
  turns: WelcomeTurns
  // How far behind the picture the words come in.
  wordsTravel: number
}

// The picture stays under the finger. The words come a little later.
export function usePageTurning({
  place,
  turns,
  wordsTravel: passedTravel,
}: PageTurningOptions) {
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const pressedAt = useRef(0)
  let wordsTravel = passedTravel
  // The words of every page but the one in sight.
  let opacityOfOtherWords = 0

  if (isRightToLeft) {
    wordsTravel = -passedTravel
  }

  if (isMotionReduced) {
    wordsTravel = 0
    // The next page is there at once, and its words must be there with it.
    opacityOfOtherWords = 1
  }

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
      turns.turnTo(place - 1)
      return
    }

    turns.turnTo(place + 1)
  }

  const wordsLook = {
    opacity: turns.turned.interpolate({
      inputRange: [place - 0.7, place, place + 0.7],
      outputRange: [opacityOfOtherWords, 1, opacityOfOtherWords],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        translateX: turns.turned.interpolate({
          inputRange: [place - 1, place, place + 1],
          outputRange: [wordsTravel, 0, -wordsTravel],
        }),
      },
    ],
  }

  const pageSettings = {
    accessible: false,
    focusable: false,
    onPress: turnWithMouse,
    onStartShouldSetResponderCapture: rememberPress,
  }

  return { wordsLook, pageSettings }
}

// The words come first on a small phone, so a tall picture gets smaller there.
export function usePictureFit() {
  const [roomHeight, setRoomHeight] = useState(0)
  const [pictureHeight, setPictureHeight] = useState(0)
  let scale = 1

  if (pictureHeight > roomHeight) {
    scale = roomHeight / pictureHeight
  }

  function rememberRoom({ nativeEvent }: LayoutChangeEvent) {
    setRoomHeight(nativeEvent.layout.height)
  }

  function rememberPicture({ nativeEvent }: LayoutChangeEvent) {
    setPictureHeight(nativeEvent.layout.height)
  }

  return { scale, rememberRoom, rememberPicture }
}

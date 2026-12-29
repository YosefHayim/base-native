import { useContext, useRef, useState } from 'react'
import {
  Animated,
  I18nManager,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { sharedDirection } from '../design/shared-direction'
import { AnimatedText } from '../design/text'
import { useReducedMotion } from '../hooks/use-reduced-motion'

export interface LargeTitle {
  scrolledDown: Animated.Value
  height: number
  // True once the title stands in the bar and no longer in the page.
  hasShrunk: boolean
  onMeasure: (height: number) => void
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
}

interface NavBarLargeTitleProps {
  title: string
  largeTitle: LargeTitle
  style?: StyleProp<ViewStyle>
}

// The page's first picture is drawn before the title is measured.
const HEIGHT_BEFORE_MEASURING = 52

// The title in the bar appears while this last part of the large one leaves.
const SHARE_WHERE_THE_BAR_TAKES_OVER = 0.6

const SMALLEST_SCALE = 0.8

// Pulled further down than its top, the title grows a little with the page.
const PULL_DISTANCE = 120
const PULLED_SCALE = 1.08

export function useLargeTitle(): LargeTitle {
  const [scrolledDown] = useState(function createScrolledDown() {
    return new Animated.Value(0)
  })
  const [height, setHeight] = useState(HEIGHT_BEFORE_MEASURING)
  const [hasShrunk, setHasShrunk] = useState(false)
  const latestScroll = useRef(0)

  function onMeasure(nextHeight: number) {
    setHeight(nextHeight)
    setHasShrunk(hasLargeTitleShrunk(latestScroll.current, nextHeight))
  }

  function onScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) {
    const nextScroll = nativeEvent.contentOffset.y

    latestScroll.current = nextScroll
    scrolledDown.setValue(nextScroll)
    setHasShrunk(hasLargeTitleShrunk(nextScroll, height))
  }

  return { hasShrunk, height, onMeasure, onScroll, scrolledDown }
}

// Stands first in the page, so it scrolls exactly with everything under it.
export function NavBarLargeTitle({
  title,
  largeTitle,
  style,
}: NavBarLargeTitleProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useIsRightToLeft()
  const { scrolledDown, height, hasShrunk } = largeTitle

  function handleLayout(event: LayoutChangeEvent) {
    largeTitle.onMeasure(event.nativeEvent.layout.height)
  }

  const opacity = scrolledDown.interpolate({
    inputRange: [height * SHARE_WHERE_THE_BAR_TAKES_OVER, height],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })
  const scale = scrolledDown.interpolate({
    inputRange: [-PULL_DISTANCE, 0, height],
    outputRange: [PULLED_SCALE, 1, SMALLEST_SCALE],
    extrapolate: 'clamp',
  })

  return (
    <View style={[looks.place, style]} onLayout={handleLayout}>
      <AnimatedText
        accessibilityElementsHidden={hasShrunk}
        accessibilityRole="header"
        aria-hidden={hasShrunk}
        importantForAccessibility={pickImportance(hasShrunk)}
        numberOfLines={2}
        style={[
          looks.title,
          pickOrigin(isRightToLeft),
          { opacity },
          isMotionReduced == false && { transform: [{ scale }] },
        ]}
      >
        {title}
      </AnimatedText>
    </View>
  )
}

// One of the two titles can always be read, never both.
export function hasLargeTitleShrunk(
  scrolledDown: number,
  height: number,
): boolean {
  const middleOfTheChange = (SHARE_WHERE_THE_BAR_TAKES_OVER + 1) / 2

  return scrolledDown >= height * middleOfTheChange
}

export function describeTitleInBar(
  { scrolledDown, height }: LargeTitle,
  isMotionReduced: boolean,
) {
  const inputRange = [height * SHARE_WHERE_THE_BAR_TAKES_OVER, height]
  const opacity = scrolledDown.interpolate({
    inputRange,
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  if (isMotionReduced) {
    return { opacity }
  }

  const translateY = scrolledDown.interpolate({
    inputRange,
    outputRange: [10, 0],
    extrapolate: 'clamp',
  })

  return { opacity, transform: [{ translateY }] }
}

function pickImportance(isHidden: boolean) {
  if (isHidden) {
    return 'no-hide-descendants'
  }

  return 'auto'
}

function pickOrigin(isRightToLeft: boolean) {
  if (isRightToLeft) {
    return originLooks.right
  }

  return originLooks.left
}

function useIsRightToLeft(): boolean {
  const direction = useContext(sharedDirection)

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

const originLooks = StyleSheet.create({
  left: {
    transformOrigin: '0% 100%',
  },
  right: {
    transformOrigin: '100% 100%',
  },
})

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    place: {
      alignSelf: 'stretch',
      paddingHorizontal: design.dialogGap,
      paddingTop: design.captionGap,
      paddingBottom: design.actionGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.pageTitleSize,
      fontWeight: '700',
      letterSpacing: -0.6,
      lineHeight: design.pageTitleSize * 1.2,
    },
  })

  return looks
}

prepareLooks(describeLooks)

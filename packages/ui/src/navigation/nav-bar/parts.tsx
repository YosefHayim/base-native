// How a nav bar works. How it looks is in nav-bar.tsx.
import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { pickImportance } from '../../device/screen-reader-reach'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useFadeScale, useReducedMotion } from '../../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { AnimatedText, Text } from '../../words-and-labels/text/text'
import { describeTitleInBar, type LargeTitle } from './large-title'

export type NavBarTitlePlace = 'full' | 'inset'

export interface NavBarLayout {
  hasBack: boolean
  hasTrailing: boolean
  titlePlace: NavBarTitlePlace
}

export interface NavBarProps {
  title: string
  backLabel?: string | null
  trailingLabel?: string | null
  onBackPress?: (() => void) | null
  onTrailingPress?: (() => void) | null
  largeTitle?: LargeTitle
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface NavBarEnds {
  // The room the title leaves free on both sides, so that it stays centered.
  titleInset: number
  measureBack: (width: number) => void
  measureTrailing: (width: number) => void
}

function ignoreWidth() {}

const SharedNavBarEnds = createContext<NavBarEnds>({
  titleInset: 0,
  measureBack: ignoreWidth,
  measureTrailing: ignoreWidth,
})

const washMilliseconds = 120
const washResting = 0
const washPressed = 1

interface NavBarFrameProps {
  backLabel: string | null
  trailingLabel: string | null
  entrance?: EntrancePreset | undefined
  // The most room one end may take.
  endWidth: number
  style: StyleProp<ViewStyle>
  children: ReactNode
}

export function NavBarFrame({
  backLabel,
  trailingLabel,
  entrance,
  endWidth,
  style,
  children,
}: NavBarFrameProps) {
  const layout = pickNavBarLayout(backLabel, trailingLabel)
  const [backWidth, measureBack] = useState(endWidth)
  const [trailingWidth, measureTrailing] = useState(endWidth)

  const titleInset = readTitleInset(layout, backWidth, trailingWidth)

  return (
    <Entrance preset={entrance} style={style}>
      <SharedNavBarEnds value={{ titleInset, measureBack, measureTrailing }}>
        {children}
      </SharedNavBarEnds>
    </Entrance>
  )
}

interface NavBarEndProps {
  label: string | null
  style: StyleProp<ViewStyle>
  children: ReactNode
}

export function NavBarBack({ label, style, children }: NavBarEndProps) {
  const { measureBack } = useContext(SharedNavBarEnds)

  if (label == null) {
    return null
  }

  return (
    <View
      onLayout={function rememberWidth(event: LayoutChangeEvent) {
        measureBack(event.nativeEvent.layout.width)
      }}
      style={style}
    >
      {children}
    </View>
  )
}

export function NavBarTrailing({ label, style, children }: NavBarEndProps) {
  const { measureTrailing } = useContext(SharedNavBarEnds)

  if (label == null) {
    return null
  }

  return (
    <View
      onLayout={function rememberWidth(event: LayoutChangeEvent) {
        measureTrailing(event.nativeEvent.layout.width)
      }}
      style={style}
    >
      {children}
    </View>
  )
}

interface NavBarTitleProps {
  title: string
  largeTitle: LargeTitle | undefined
  style: StyleProp<TextStyle>
  // The line under the bar, once the large title has left.
  lineStyle: StyleProp<ViewStyle>
}

export function NavBarTitle({
  title,
  largeTitle,
  style,
  lineStyle,
}: NavBarTitleProps) {
  const { titleInset } = useContext(SharedNavBarEnds)
  const titleLook = [style, { left: titleInset, right: titleInset }]

  if (largeTitle != null) {
    return (
      <ShrinkingTitle
        largeTitle={largeTitle}
        lineStyle={lineStyle}
        style={titleLook}
        title={title}
      />
    )
  }

  // The bar can't grow, so its title keeps its size, as in the bars of iOS.
  return (
    <Text
      accessibilityRole="header"
      maxFontSizeMultiplier={1}
      numberOfLines={1}
      style={titleLook}
    >
      {title}
    </Text>
  )
}

interface ShrinkingTitleProps {
  title: string
  largeTitle: LargeTitle
  style: StyleProp<TextStyle>
  lineStyle: StyleProp<ViewStyle>
}

// The bar has no line while the large title stands under it, and both arrive
// together: the title and the line that separates the page from the bar.
function ShrinkingTitle({
  title,
  largeTitle,
  style,
  lineStyle,
}: ShrinkingTitleProps) {
  const isMotionReduced = useReducedMotion()
  const isHidden = largeTitle.hasShrunk == false
  const motion = describeTitleInBar(largeTitle, isMotionReduced)

  return (
    <>
      <AnimatedText
        accessibilityElementsHidden={isHidden}
        accessibilityRole="header"
        aria-hidden={isHidden}
        importantForAccessibility={pickImportance(isHidden)}
        maxFontSizeMultiplier={1}
        numberOfLines={1}
        style={[style, motion]}
      >
        {title}
      </AnimatedText>
      <Animated.View
        pointerEvents="none"
        style={[lineStyle, { opacity: motion.opacity }]}
      />
    </>
  )
}

interface NavBarControlProps {
  onPress: (() => void) | null
  style: StyleProp<ViewStyle>
  // Fades in under a finger.
  washStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function NavBarControl({
  onPress,
  style,
  washStyle,
  children,
}: NavBarControlProps) {
  const fadeScale = useFadeScale()
  const wash = useAnimatedValue(washResting)

  function fadeWash(nextWash: number) {
    const fade = Animated.timing(wash, {
      toValue: nextWash,
      duration: washMilliseconds * fadeScale,
      useNativeDriver: canUseNativeDriver(),
    })

    fade.start()
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={function pressControl() {
        onPress?.()
      }}
      onPressIn={function showWash() {
        fadeWash(washPressed)
      }}
      onPressOut={function hideWash() {
        fadeWash(washResting)
      }}
      style={style}
    >
      <Animated.View
        pointerEvents="none"
        style={[washStyle, { opacity: wash }]}
      />
      {children}
    </Pressable>
  )
}

// A present end insets the title on both sides so it stays centered.
export function pickNavBarLayout(
  backLabel: string | null,
  trailingLabel: string | null,
): NavBarLayout {
  const hasBack = backLabel != null
  const hasTrailing = trailingLabel != null
  const hasEitherEnd = hasBack || hasTrailing

  if (hasEitherEnd) {
    return {
      hasBack,
      hasTrailing,
      titlePlace: 'inset',
    }
  }

  return {
    hasBack,
    hasTrailing,
    titlePlace: 'full',
  }
}

// Both sides give up the wider end's width, so the title stays centered.
function readTitleInset(
  layout: NavBarLayout,
  backWidth: number,
  trailingWidth: number,
): number {
  let widestEnd = 0

  if (layout.hasBack) {
    widestEnd = backWidth
  }

  if (layout.hasTrailing) {
    widestEnd = Math.max(widestEnd, trailingWidth)
  }

  return widestEnd
}

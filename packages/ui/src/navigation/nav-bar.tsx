import { useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { AnimatedText, Text } from '../design/text'
import { useFadeScale, useReducedMotion } from '../hooks/use-reduced-motion'
import { ChevronLeftMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { describeTitleInBar, type LargeTitle } from './nav-bar-large-title'

export { NavBarLargeTitle, useLargeTitle } from './nav-bar-large-title'

// A phone screen bar is taller than a button.
const navBarHeight = 44

// The most room one end may take.
const sideSlotWidth = 112

const washMilliseconds = 120
const washResting = 0
const washPressed = 1

export type NavBarTitlePlace = 'full' | 'inset'

export interface NavBarLayout {
  hasBack: boolean
  hasTrailing: boolean
  titlePlace: NavBarTitlePlace
}

interface NavBarProps {
  title: string
  backLabel?: string | null
  trailingLabel?: string | null
  onBackPress?: (() => void) | null
  onTrailingPress?: (() => void) | null
  largeTitle?: LargeTitle
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ShrinkingTitleProps {
  title: string
  largeTitle: LargeTitle
  style: StyleProp<TextStyle>
}

interface NavBarBackProps {
  hasBack: boolean
  label: string | null
  onMeasure: (layoutEvent: LayoutChangeEvent) => void
  onPress: (() => void) | null
}

interface NavBarTrailingProps {
  hasTrailing: boolean
  label: string | null
  onMeasure: (layoutEvent: LayoutChangeEvent) => void
  onPress: (() => void) | null
}

interface NavBarControlProps {
  isBack: boolean
  label: string
  onPress: (() => void) | null
}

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
  const looks = useLooks(describeLooks)
  const layout = pickNavBarLayout(backLabel, trailingLabel)
  const [backWidth, setBackWidth] = useState(sideSlotWidth)
  const [trailingWidth, setTrailingWidth] = useState(sideSlotWidth)

  function measureBack(layoutEvent: LayoutChangeEvent) {
    setBackWidth(layoutEvent.nativeEvent.layout.width)
  }

  function measureTrailing(layoutEvent: LayoutChangeEvent) {
    setTrailingWidth(layoutEvent.nativeEvent.layout.width)
  }

  const titleInset = readTitleInset(layout, backWidth, trailingWidth)
  const titleLook = [looks.title, { left: titleInset, right: titleInset }]

  function showTitle() {
    if (largeTitle != null) {
      return (
        <ShrinkingTitle
          largeTitle={largeTitle}
          style={titleLook}
          title={title}
        />
      )
    }

    return (
      <Text accessibilityRole="header" numberOfLines={1} style={titleLook}>
        {title}
      </Text>
    )
  }

  const barLook = [looks.bar, largeTitle != null && looks.clearLine, style]

  return (
    <Entrance preset={entrance} style={barLook}>
      <NavBarBack
        hasBack={layout.hasBack}
        label={backLabel}
        onMeasure={measureBack}
        onPress={onBackPress}
      />
      {showTitle()}
      <NavBarTrailing
        hasTrailing={layout.hasTrailing}
        label={trailingLabel}
        onMeasure={measureTrailing}
        onPress={onTrailingPress}
      />
    </Entrance>
  )
}

// The bar has no line while the large title stands under it, and both arrive
// together: the title and the line that separates the page from the bar.
function ShrinkingTitle({ title, largeTitle, style }: ShrinkingTitleProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const isHidden = largeTitle.hasShrunk == false
  const motion = describeTitleInBar(largeTitle, isMotionReduced)

  function pickImportance() {
    if (isHidden) {
      return 'no-hide-descendants'
    }

    return 'auto'
  }

  return (
    <>
      <AnimatedText
        accessibilityElementsHidden={isHidden}
        accessibilityRole="header"
        aria-hidden={isHidden}
        importantForAccessibility={pickImportance()}
        numberOfLines={1}
        style={[style, motion]}
      >
        {title}
      </AnimatedText>
      <Animated.View
        pointerEvents="none"
        style={[looks.line, { opacity: motion.opacity }]}
      />
    </>
  )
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

function NavBarBack({ hasBack, label, onMeasure, onPress }: NavBarBackProps) {
  const looks = useLooks(describeLooks)
  const isBackHidden = hasBack == false

  if (isBackHidden) {
    return null
  }

  const isLabelMissing = label == null

  if (isLabelMissing) {
    return null
  }

  return (
    <View onLayout={onMeasure} style={looks.leading}>
      <NavBarControl isBack={true} label={label} onPress={onPress} />
    </View>
  )
}

function NavBarTrailing({
  hasTrailing,
  label,
  onMeasure,
  onPress,
}: NavBarTrailingProps) {
  const looks = useLooks(describeLooks)
  const isTrailingHidden = hasTrailing == false

  if (isTrailingHidden) {
    return null
  }

  const isLabelMissing = label == null

  if (isLabelMissing) {
    return null
  }

  return (
    <View onLayout={onMeasure} style={looks.trailing}>
      <NavBarControl isBack={false} label={label} onPress={onPress} />
    </View>
  )
}

function NavBarControl({ isBack, label, onPress }: NavBarControlProps) {
  const looks = useLooks(describeLooks)
  const fadeScale = useFadeScale()
  const [wash] = useState(function createWash() {
    return new Animated.Value(washResting)
  })

  function handlePressIn() {
    fadeNavBarWash(wash, washPressed, fadeScale)
  }

  function handlePressOut() {
    fadeNavBarWash(wash, washResting, fadeScale)
  }

  function handlePress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  function showChevron() {
    if (isBack) {
      return <ChevronLeftMark />
    }

    return null
  }

  const washLook = {
    opacity: wash,
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={looks.control}
    >
      <Animated.View pointerEvents="none" style={[looks.wash, washLook]} />
      {showChevron()}
      <Text numberOfLines={1} style={looks.controlLabel}>
        {label}
      </Text>
    </Pressable>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    bar: {
      alignSelf: 'stretch',
      width: '100%',
      height: navBarHeight,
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
      maxWidth: sideSlotWidth,
      justifyContent: 'center',
      alignItems: 'flex-start',
      paddingLeft: design.buttonPaddingSmall,
    },
    trailing: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      right: 0,
      maxWidth: sideSlotWidth,
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingRight: design.buttonPaddingSmall,
    },
    title: {
      position: 'absolute',
      top: 0,
      height: navBarHeight,
      lineHeight: navBarHeight,
      textAlign: 'center',
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    control: {
      minHeight: design.controlHeightSmall,
      maxWidth: sideSlotWidth,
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

  return looks
}

function fadeNavBarWash(
  wash: Animated.Value,
  nextWash: number,
  fadeScale: number,
) {
  const isWeb = Platform.OS == 'web'

  const fade = Animated.timing(wash, {
    toValue: nextWash,
    duration: washMilliseconds * fadeScale,
    useNativeDriver: isWeb == false,
  })

  fade.start()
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

prepareLooks(describeLooks)

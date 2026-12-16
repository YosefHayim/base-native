import { useState } from 'react'
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { ChevronLeftMark } from './marks'
import { theme } from './theme'

// A phone screen bar is taller than a button.
const navBarHeight = 44

// Both ends use this width so the title stays centered.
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
  onGoBack?: (() => void) | null
  onPressTrailing?: (() => void) | null
  entrance?: EntrancePreset
}

interface NavBarBackProps {
  hasBack: boolean
  label: string | null
  onPress: (() => void) | null
}

interface NavBarTrailingProps {
  hasTrailing: boolean
  label: string | null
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
  onGoBack = null,
  onPressTrailing = null,
  entrance = 'rise',
}: NavBarProps) {
  const layout = pickNavBarLayout(backLabel, trailingLabel)
  const titleLook = pickTitleLook(layout.titlePlace)

  return (
    <Entrance preset={entrance} style={looks.bar}>
      <NavBarBack
        hasBack={layout.hasBack}
        label={backLabel}
        onPress={onGoBack}
      />
      <Text accessibilityRole="header" numberOfLines={1} style={titleLook}>
        {title}
      </Text>
      <NavBarTrailing
        hasTrailing={layout.hasTrailing}
        label={trailingLabel}
        onPress={onPressTrailing}
      />
    </Entrance>
  )
}

function NavBarBack({ hasBack, label, onPress }: NavBarBackProps) {
  const isBackHidden = hasBack == false

  if (isBackHidden) {
    return null
  }

  const isLabelMissing = label == null

  if (isLabelMissing) {
    return null
  }

  return (
    <View style={looks.leading}>
      <NavBarControl isBack={true} label={label} onPress={onPress} />
    </View>
  )
}

function NavBarTrailing({ hasTrailing, label, onPress }: NavBarTrailingProps) {
  const isTrailingHidden = hasTrailing == false

  if (isTrailingHidden) {
    return null
  }

  const isLabelMissing = label == null

  if (isLabelMissing) {
    return null
  }

  return (
    <View style={looks.trailing}>
      <NavBarControl isBack={false} label={label} onPress={onPress} />
    </View>
  )
}

function NavBarControl({ isBack, label, onPress }: NavBarControlProps) {
  const [wash] = useState(function createWash() {
    return new Animated.Value(washResting)
  })

  function handlePressIn() {
    fadeNavBarWash(wash, washPressed)
  }

  function handlePressOut() {
    fadeNavBarWash(wash, washResting)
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

const looks = StyleSheet.create({
  bar: {
    alignSelf: 'stretch',
    width: '100%',
    height: navBarHeight,
    backgroundColor: theme.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  leading: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: sideSlotWidth,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: theme.buttonPaddingSmall,
  },
  trailing: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: sideSlotWidth,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: theme.buttonPaddingSmall,
  },
  title: {
    position: 'absolute',
    top: 0,
    height: navBarHeight,
    lineHeight: navBarHeight,
    textAlign: 'center',
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  titleFull: {
    left: 0,
    right: 0,
  },
  titleInset: {
    left: sideSlotWidth,
    right: sideSlotWidth,
  },
  control: {
    minHeight: theme.controlHeightSmall,
    maxWidth: sideSlotWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.actionGap,
    paddingHorizontal: theme.actionGap,
    borderRadius: theme.radiusMedium,
  },
  wash: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: theme.accent,
    borderRadius: theme.radiusMedium,
  },
  controlLabel: {
    flexShrink: 1,
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})

function pickTitleLook(titlePlace: NavBarTitlePlace) {
  switch (titlePlace) {
    case 'full':
      return [looks.title, looks.titleFull]

    case 'inset':
      return [looks.title, looks.titleInset]
  }
}

function fadeNavBarWash(wash: Animated.Value, nextWash: number) {
  const isWeb = Platform.OS == 'web'

  const fade = Animated.timing(wash, {
    toValue: nextWash,
    duration: washMilliseconds,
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

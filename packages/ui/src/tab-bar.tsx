import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { Icon, type IconName } from './icon'
import type { ColorToken, Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

const INDICATOR_WIDTH = 56

export type TabBarMark = 'count' | 'dot' | 'plain'

export interface TabBarTab {
  count: number | null
  hasDot: boolean
  icon: IconName
  label: string
  name: string
}

interface TabBarProps {
  tabs: readonly TabBarTab[]
  activeName?: string
  defaultActiveName?: string
  onActiveNameChange?: (nextName: string) => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TabBarFrame {
  left: number
  name: string
  width: number
}

interface TabBarPress {
  pressed: boolean
}

interface TabBarTabButtonProps {
  isActive: boolean
  onChoose: (nextName: string) => void
  onMeasure: (nextFrame: TabBarFrame) => void
  tab: TabBarTab
}

interface TabBarMarkPlateProps {
  count: number | null
  hasDot: boolean
}

interface TabBarCountProps {
  count: number | null
}

interface TabBarIndicatorSlotProps {
  frame: TabBarFrame | null
}

interface TabBarIndicatorProps {
  frame: TabBarFrame
}

interface IndicatorShift {
  transform: { translateX: Animated.Value }[]
}

export function pickTabBarMark(
  count: number | null,
  hasDot: boolean,
): TabBarMark {
  const hasCount = isPositiveCount(count)

  if (hasCount) {
    return 'count'
  }

  if (hasDot) {
    return 'dot'
  }

  return 'plain'
}

function isPositiveCount(count: number | null): boolean {
  const isMissingCount = count == null

  if (isMissingCount) {
    return false
  }

  const isPositive = count > 0

  return isPositive
}

export function TabBar({
  tabs,
  activeName: passedName,
  defaultActiveName,
  onActiveNameChange,
  style,
  entrance = 'rise',
}: TabBarProps) {
  const looks = useLooks(describeLooks)
  const startingName = readStartingName(defaultActiveName)
  const [keptName, setKeptName] = useState(startingName)
  const [frames, setFrames] = useState<readonly TabBarFrame[]>([])

  function chooseTab(nextName: string) {
    const isKeptHere = passedName == null

    if (isKeptHere) {
      setKeptName(nextName)
    }

    const isMissingChange = onActiveNameChange == null

    if (isMissingChange) {
      return
    }

    onActiveNameChange(nextName)
  }

  function rememberTabFrame(nextFrame: TabBarFrame) {
    function keepFrames(currentFrames: readonly TabBarFrame[]) {
      return keepTabBarFrame(currentFrames, nextFrame)
    }

    setFrames(keepFrames)
  }

  const requestedName = readRequestedName(passedName, keptName)
  const activeName = readActiveTabName(tabs, requestedName)
  const activeFrame = findTabBarFrame(frames, activeName)

  function showTab(tab: TabBarTab) {
    const isActive = tab.name == activeName

    return (
      <TabBarTabButton
        isActive={isActive}
        key={tab.name}
        onChoose={chooseTab}
        onMeasure={rememberTabFrame}
        tab={tab}
      />
    )
  }

  return (
    <Entrance preset={entrance} style={[looks.entrance, style]}>
      <View accessibilityRole="tablist" style={looks.bar}>
        <TabBarIndicatorSlot frame={activeFrame} />
        {tabs.map(showTab)}
      </View>
    </Entrance>
  )
}

function TabBarTabButton({
  isActive,
  onChoose,
  onMeasure,
  tab,
}: TabBarTabButtonProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()

  function handlePress() {
    const isAlreadyActive = isActive

    if (isAlreadyActive) {
      return
    }

    onChoose(tab.name)
  }

  function handleTabLayout(layoutEvent: LayoutChangeEvent) {
    const layout = layoutEvent.nativeEvent.layout

    onMeasure({
      left: layout.x,
      name: tab.name,
      width: layout.width,
    })
  }

  function pickTabLook({ pressed }: TabBarPress) {
    const isPressed = pressed

    if (isPressed) {
      return [looks.tab, looks.tabPressed]
    }

    return looks.tab
  }

  const iconColor = pickIconColor(isActive)
  const labelLook = pickLabelLook(isActive, looks)

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      onLayout={handleTabLayout}
      onPress={handlePress}
      style={pickTabLook}
    >
      <View style={looks.iconSeat}>
        <View style={looks.iconGlyph}>
          <Icon
            color={iconColor}
            height={theme.controlHeightExtraSmall}
            name={tab.icon}
            width={theme.controlHeightExtraSmall}
          />
          <TabBarMarkPlate count={tab.count} hasDot={tab.hasDot} />
        </View>
      </View>
      <Text numberOfLines={1} style={labelLook}>
        {tab.label}
      </Text>
    </Pressable>
  )
}

function TabBarMarkPlate({ count, hasDot }: TabBarMarkPlateProps) {
  const looks = useLooks(describeLooks)
  const mark = pickTabBarMark(count, hasDot)

  switch (mark) {
    case 'plain':
      return null

    case 'dot':
      return <View style={looks.markDot} />

    case 'count':
      return <TabBarCount count={count} />
  }
}

function TabBarCount({ count }: TabBarCountProps) {
  const looks = useLooks(describeLooks)
  const isMissingCount = count == null

  if (isMissingCount) {
    return null
  }

  const countLabel = String(count)

  return (
    <View style={looks.countPlate}>
      <Text style={looks.countLabel}>{countLabel}</Text>
    </View>
  )
}

function TabBarIndicatorSlot({ frame }: TabBarIndicatorSlotProps) {
  const isMissingFrame = frame == null

  if (isMissingFrame) {
    return null
  }

  return <TabBarIndicator frame={frame} />
}

function TabBarIndicator({ frame }: TabBarIndicatorProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [shift] = useState(function createShift() {
    return new Animated.Value(readIndicatorShift(frame))
  })
  const hasPlaced = useRef(false)

  useEffect(
    function slideToActiveTab() {
      const nextShift = readIndicatorShift(frame)
      const isFirstPlace = hasPlaced.current == false

      if (isFirstPlace) {
        hasPlaced.current = true
        return
      }

      playIndicatorSlide(shift, nextShift, isMotionReduced)
    },
    [frame, isMotionReduced, shift],
  )

  const motionLook = readIndicatorMotion(shift)

  return (
    <Animated.View pointerEvents="none" style={[looks.indicator, motionLook]} />
  )
}

function readStartingName(
  defaultActiveName: string | undefined,
): string | null {
  const isMissingStart = defaultActiveName == null

  if (isMissingStart) {
    return null
  }

  return defaultActiveName
}

function readRequestedName(
  passedName: string | undefined,
  keptName: string | null,
): string | null {
  const isUncontrolled = passedName == null

  if (isUncontrolled) {
    return keptName
  }

  return passedName
}

function readActiveTabName(
  tabs: readonly TabBarTab[],
  requestedName: string | null,
): string | null {
  const hasRequested = hasTabName(tabs, requestedName)

  if (hasRequested) {
    return requestedName
  }

  return readFirstTabName(tabs)
}

function hasTabName(tabs: readonly TabBarTab[], name: string | null): boolean {
  const isMissingName = name == null

  if (isMissingName) {
    return false
  }

  const found = tabs.some(function hasSameName(tab) {
    const isSameName = tab.name == name

    return isSameName
  })

  return found
}

function readFirstTabName(tabs: readonly TabBarTab[]): string | null {
  const firstTab = tabs[0]
  const isMissingFirst = firstTab == null

  if (isMissingFirst) {
    return null
  }

  return firstTab.name
}

function findTabBarFrame(
  frames: readonly TabBarFrame[],
  name: string | null,
): TabBarFrame | null {
  const isMissingName = name == null

  if (isMissingName) {
    return null
  }

  const found = frames.find(function hasSameName(frame) {
    const isSameName = frame.name == name

    return isSameName
  })
  const isMissingFrame = found == null

  if (isMissingFrame) {
    return null
  }

  return found
}

function keepTabBarFrame(
  frames: readonly TabBarFrame[],
  nextFrame: TabBarFrame,
): readonly TabBarFrame[] {
  const currentFrame = findTabBarFrame(frames, nextFrame.name)
  const isSamePlace =
    currentFrame != null &&
    currentFrame.left == nextFrame.left &&
    currentFrame.width == nextFrame.width

  if (isSamePlace) {
    return frames
  }

  const keepingOtherFrames = frames.filter(function hasDifferentName(frame) {
    const isDifferentName = frame.name != nextFrame.name

    return isDifferentName
  })

  return keepingOtherFrames.concat([nextFrame])
}

function pickIconColor(isActive: boolean): ColorToken {
  if (isActive) {
    return 'foreground'
  }

  return 'mutedForeground'
}

function pickLabelLook(isActive: boolean, looks: Looks) {
  if (isActive) {
    return looks.labelActive
  }

  return looks.labelQuiet
}

function readIndicatorShift(frame: TabBarFrame): number {
  const spare = frame.width - INDICATOR_WIDTH
  const centered = spare / 2

  return frame.left + centered
}

function readIndicatorMotion(shift: Animated.Value): IndicatorShift {
  return {
    transform: [{ translateX: shift }],
  }
}

function playIndicatorSlide(
  shift: Animated.Value,
  nextShift: number,
  isMotionReduced: boolean,
) {
  const slide = Animated.timing(shift, {
    toValue: nextShift,
    duration: pickMotionMilliseconds(isMotionReduced, SLIDE_MILLISECONDS),
    useNativeDriver: canUseNativeDriver(),
  })

  slide.start()
}

function canUseNativeDriver(): boolean {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return false
  }

  return true
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    entrance: {
      alignSelf: 'stretch',
      width: '100%',
    },
    bar: {
      alignItems: 'stretch',
      backgroundColor: theme.background,
      borderTopColor: theme.border,
      borderTopWidth: 1,
      flexDirection: 'row',
      paddingBottom: theme.actionGap,
      width: '100%',
    },
    tab: {
      alignItems: 'center',
      flex: 1,
      gap: theme.captionGap,
      justifyContent: 'center',
      paddingBottom: theme.captionGap,
      paddingTop: theme.actionGap,
    },
    tabPressed: {
      opacity: 0.6,
    },
    iconSeat: {
      alignItems: 'center',
      height: theme.controlHeight,
      justifyContent: 'center',
      position: 'relative',
      width: theme.controlHeight,
    },
    iconGlyph: {
      alignItems: 'center',
      height: theme.controlHeightExtraSmall,
      justifyContent: 'center',
      position: 'relative',
      width: theme.controlHeightExtraSmall,
    },
    labelActive: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    labelQuiet: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    countPlate: {
      alignItems: 'center',
      backgroundColor: theme.destructive,
      borderRadius: theme.switchHeight,
      height: theme.switchHeight,
      justifyContent: 'center',
      minWidth: theme.switchHeight,
      paddingHorizontal: theme.switchInset,
      position: 'absolute',
      // Far enough out that the icon under the count stays readable.
      right: -theme.fieldPaddingHorizontal,
      top: -theme.actionGap,
      zIndex: 1,
    },
    countLabel: {
      color: theme.destructiveForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
      lineHeight: theme.switchHeight,
    },
    markDot: {
      backgroundColor: theme.destructive,
      borderRadius: theme.actionGap,
      height: theme.actionGap,
      position: 'absolute',
      right: -theme.switchInset,
      top: -theme.switchInset,
      width: theme.actionGap,
      zIndex: 1,
    },
    indicator: {
      backgroundColor: theme.secondary,
      borderRadius: theme.controlHeightSmall,
      height: theme.controlHeightSmall,
      left: 0,
      position: 'absolute',
      // Centers the pill on the icon seat, which sits below the tab's top padding.
      top:
        theme.actionGap + (theme.controlHeight - theme.controlHeightSmall) / 2,
      width: INDICATOR_WIDTH,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

const SLIDE_MILLISECONDS = 200

prepareLooks(describeLooks)

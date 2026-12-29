import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { UnreadCount } from '../buttons/unread-count'
import {
  type DescribeUnread,
  englishUnreadCountWords,
  readUnreadLabel,
} from '../buttons/unread-count-words'
import type { ColorToken, Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { scrollsUpAndDown } from '../device/web-touches'
import {
  type MarkerChoices,
  useMarkerChoices,
} from '../hooks/use-marker-choices'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useSelectionMotion } from '../hooks/use-selection-motion'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  MarkerLane,
  MovingMarker,
  useIsRightToLeft,
} from '../motion/moving-marker'

const INDICATOR_WIDTH = 56

export interface TabBarTab {
  count: number | null
  hasDot: boolean
  icon: IconName
  label: string
  name: string
}

interface TabBarProps {
  tabs: readonly TabBarTab[]
  value?: string
  defaultValue?: string
  onValueChange?: (nextName: string) => void
  // Said after a tab's label for its count or its dot.
  describeUnread?: DescribeUnread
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
  describeUnread: DescribeUnread
  isActive: boolean
  isLast: boolean
  // The marker is over this tab, also while it is on its way.
  isShownActive: boolean
  marker: MarkerChoices | null
  onChoose: (nextName: string) => void
  onMeasure: (nextFrame: TabBarFrame) => void
  tab: TabBarTab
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

export function TabBar({
  tabs,
  value: passedName,
  defaultValue,
  onValueChange,
  describeUnread,
  style,
  entrance,
}: TabBarProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('unreadCount', englishUnreadCountWords, {
    unread: describeUnread,
  })
  const design = useDesign()
  const isRightToLeft = useIsRightToLeft()
  const selectionMotion = useSelectionMotion()
  const startingName = readStartingName(defaultValue)
  const [keptName, setKeptName] = useState(startingName)
  const [frames, setFrames] = useState<readonly TabBarFrame[]>([])

  function chooseTab(nextName: string) {
    const isKeptHere = passedName == null

    if (isKeptHere) {
      setKeptName(nextName)
    }

    const isMissingChange = onValueChange == null

    if (isMissingChange) {
      return
    }

    onValueChange(nextName)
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
  const isLiquid = selectionMotion == 'liquid'
  const marker = useMarkerChoices({
    value: activeName,
    onChoose: chooseTab,
    markerWidth: INDICATOR_WIDTH,
  })

  let shownName = activeName

  if (isLiquid) {
    shownName = marker.shownValue
  }

  function showTab(tab: TabBarTab) {
    return (
      <TabBarTabButton
        describeUnread={words.unread}
        isActive={tab.name == activeName}
        isLast={tab == tabs.at(-1)}
        isShownActive={tab.name == shownName}
        key={tab.name}
        marker={pickSharedMarker(marker, isLiquid)}
        onChoose={chooseTab}
        onMeasure={rememberTabFrame}
        tab={tab}
      />
    )
  }

  // The other direction puts every tab in a new place, and a browser only
  // reports a new size. Drawn anew, they are all measured again.
  return (
    <Entrance preset={entrance} style={[looks.entrance, style]}>
      <View
        accessibilityRole="tablist"
        key={String(isRightToLeft)}
        style={[looks.bar, isLiquid && looks.draggable]}
        {...(isLiquid && marker.touches)}
      >
        <MarkerLane style={looks.markerLane}>
          {isLiquid == false && <TabBarIndicatorSlot frame={activeFrame} />}

          {isLiquid && marker.goal != null && (
            <MovingMarker
              goal={marker.goal}
              radius={design.controlHeightSmall}
              raised={false}
              style={looks.marker}
              thickness={design.controlHeightSmall}
              onMove={marker.followMarker}
            />
          )}
        </MarkerLane>

        {tabs.map(showTab)}
      </View>
    </Entrance>
  )
}

function pickSharedMarker(
  marker: MarkerChoices,
  isLiquid: boolean,
): MarkerChoices | null {
  if (isLiquid) {
    return marker
  }

  return null
}

function TabBarTabButton({
  describeUnread,
  isActive,
  isLast,
  isShownActive,
  marker,
  onChoose,
  onMeasure,
  tab,
}: TabBarTabButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const markerEvents = marker?.readChoiceEvents(tab.name)

  function handlePress() {
    const isAlreadyActive = isActive

    if (isAlreadyActive) {
      return
    }

    if (markerEvents != null) {
      markerEvents.onPress()
      return
    }

    onChoose(tab.name)
  }

  function handleTabLayout(layoutEvent: LayoutChangeEvent) {
    const layout = layoutEvent.nativeEvent.layout

    markerEvents?.onLayout(layoutEvent)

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

  const iconColor = pickIconColor(isShownActive)
  const labelLook = pickLabelLook(isShownActive, looks)
  const { count, hasDot, label } = tab
  const unreadLabel = readUnreadLabel({ label, count, hasDot, describeUnread })

  return (
    <Pressable
      accessibilityLabel={unreadLabel}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      onLayout={handleTabLayout}
      onPress={handlePress}
      onPressIn={markerEvents?.onPressIn}
      onPressOut={markerEvents?.onPressOut}
      onStartShouldSetResponderCapture={
        markerEvents?.onStartShouldSetResponderCapture
      }
      style={pickTabLook}
    >
      <View style={looks.iconSeat}>
        <View style={looks.iconGlyph}>
          <Icon
            color={iconColor}
            height={design.controlHeightExtraSmall}
            name={tab.icon}
            width={design.controlHeightExtraSmall}
          />
          <UnreadCount
            count={count}
            dotStyle={looks.dotPlace}
            hasDot={hasDot}
            style={[looks.countPlace, isLast && looks.lastCountPlace]}
          />
        </View>
      </View>
      <Text numberOfLines={1} style={labelLook}>
        {label}
      </Text>
    </Pressable>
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
  const timeScale = useTimeScale()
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

      playIndicatorSlide(shift, nextShift, timeScale)
    },
    [frame, shift, timeScale],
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
  timeScale: number,
) {
  const slide = Animated.timing(shift, {
    toValue: nextShift,
    duration: SLIDE_MILLISECONDS * timeScale,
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    entrance: {
      alignSelf: 'stretch',
      width: '100%',
    },
    bar: {
      alignItems: 'stretch',
      backgroundColor: design.background,
      borderTopColor: design.border,
      borderTopWidth: 1,
      flexDirection: 'row',
      paddingBottom: design.actionGap,
      width: '100%',
    },
    tab: {
      alignItems: 'center',
      flex: 1,
      gap: design.captionGap,
      justifyContent: 'center',
      paddingBottom: design.captionGap,
      paddingTop: design.actionGap,
    },
    tabPressed: {
      opacity: 0.6,
    },
    iconSeat: {
      alignItems: 'center',
      height: design.controlHeight,
      justifyContent: 'center',
      position: 'relative',
      width: design.controlHeight,
    },
    iconGlyph: {
      alignItems: 'center',
      height: design.controlHeightExtraSmall,
      justifyContent: 'center',
      position: 'relative',
      width: design.controlHeightExtraSmall,
    },
    labelActive: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    labelQuiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    countPlace: {
      position: 'absolute',
      // Held at the side that touches the icon, so a longer number grows away
      // from it and the icon stays readable.
      start:
        design.controlHeightExtraSmall +
        design.fieldPaddingHorizontal -
        design.switchHeight,
      top: -design.actionGap,
      zIndex: 1,
    },
    // The last tab ends at the screen's edge, so there a longer number grows
    // over the icon.
    lastCountPlace: {
      end: -design.fieldPaddingHorizontal,
      start: 'auto',
    },
    dotPlace: {
      end: 'auto',
      start:
        design.controlHeightExtraSmall + design.switchInset - design.actionGap,
      top: -design.switchInset,
    },
    draggable: {
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    markerLane: {
      height: design.controlHeightSmall,
      // Centers the pill on the icon seat, which sits below the tab's top padding.
      top:
        design.actionGap +
        (design.controlHeight - design.controlHeightSmall) / 2,
    },
    marker: {
      backgroundColor: design.secondary,
    },
    indicator: {
      backgroundColor: design.secondary,
      borderRadius: design.controlHeightSmall,
      height: design.controlHeightSmall,
      left: 0,
      position: 'absolute',
      top: 0,
      width: INDICATOR_WIDTH,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

const SLIDE_MILLISECONDS = 200

prepareLooks(describeLooks)

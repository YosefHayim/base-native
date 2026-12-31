// How a tab bar works. How it looks is in tab-bar.tsx.
import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import {
  type DescribeUnread,
  englishUnreadCountWords,
  readUnreadLabel,
  type UnreadCountWords,
} from '../../buttons/unread-count/words'
import type { SomeWords } from '../../design/language'
import { canUseNativeDriver } from '../../device/native-driver'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import {
  type MarkerChoices,
  useMarkerChoices,
} from '../../hooks/use-marker-choices'
import { useOwnValue } from '../../hooks/use-own-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useSelectionMotion } from '../../hooks/use-selection-motion'
import { useWords } from '../../hooks/use-words'
import type { IconName } from '../../icons/icon/icon'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { MarkerLane, MovingMarker } from '../../motion/moving-marker'
import { type TabDrop, useIsDropShown } from '../tab-drop'

export interface TabBarTab {
  count?: number | null
  hasDot?: boolean
  icon: IconName
  label: string
  name: string
}

export interface TabBarProps {
  tabs: readonly TabBarTab[]
  value?: string
  defaultValue?: string
  onValueChange?: (nextName: string) => void
  words?: SomeWords<UnreadCountWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
  // A clear drop in front of the tabs, such as GlassDrop from glass-drop.
  drop?: TabDrop
}

export interface TabBarTabPlace {
  tab: TabBarTab
  // The marker is over this tab, also while it is on its way.
  isActive: boolean
  isLast: boolean
}

interface TabBarRowProps extends TabBarProps {
  barStyle: StyleProp<ViewStyle>
  tabStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  // The pill behind the open tab: its size, corners and color.
  markerStyle: ViewStyle
  // Where the pill travels.
  markerLaneStyle: StyleProp<ViewStyle>
  // What one tab shows.
  renderFace: (place: TabBarTabPlace) => ReactNode
}

interface TabBarFrame {
  left: number
  name: string
  width: number
}

const SLIDE_MILLISECONDS = 200

export function TabBarRow({
  tabs,
  value,
  defaultValue,
  onValueChange,
  words: passedWords,
  style,
  entrance,
  drop: Drop,
  barStyle,
  tabStyle,
  pressedStyle,
  markerStyle,
  markerLaneStyle,
  renderFace,
}: TabBarRowProps) {
  const words = useWords('unreadCount', englishUnreadCountWords, passedWords)
  const isRightToLeft = useRightToLeft()
  const selectionMotion = useSelectionMotion()
  const [requestedName, chooseTab] = useOwnValue(
    value,
    defaultValue ?? null,
    onValueChange,
  )
  const [frames, setFrames] = useState<readonly TabBarFrame[]>([])

  function rememberTabFrame(nextFrame: TabBarFrame) {
    function keepFrames(currentFrames: readonly TabBarFrame[]) {
      return keepTabBarFrame(currentFrames, nextFrame)
    }

    setFrames(keepFrames)
  }

  const activeName = readActiveTabName(tabs, requestedName)
  const isDropShown = useIsDropShown(Drop)
  const [row, setRow] = useState({ width: 0, height: 0 })
  // A marker that a finger can carry, the liquid one or the drop.
  const isDraggable = selectionMotion == 'liquid' || isDropShown
  const markerWidth = Number(markerStyle.width)
  const markerHeight = Number(markerStyle.height)

  const marker = useMarkerChoices({
    value: activeName,
    onChoose: chooseTab,
    // The drop is as wide as its whole tab.
    ...(isDropShown == false && { markerWidth }),
  })

  function rememberRow(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setRow({ width, height })
  }

  let shownName = activeName
  let sharedMarker: MarkerChoices | null = null

  if (isDraggable) {
    shownName = marker.shownValue
    sharedMarker = marker
  }

  function readPlace(tab: TabBarTab): TabBarTabPlace {
    return { tab, isActive: tab.name == shownName, isLast: tab == tabs.at(-1) }
  }

  const activeFrame = frames.find(function isActiveFrame(frame) {
    return frame.name == activeName
  })
  const rowLook = StyleSheet.flatten(barStyle)

  // The other direction puts every tab in a new place, and a browser only
  // reports a new size. Drawn anew, they are all measured again.
  return (
    <Entrance preset={entrance} style={style}>
      <View
        accessibilityRole="tablist"
        key={String(isRightToLeft)}
        style={[barStyle, isDraggable && styles.draggable]}
        onLayout={rememberRow}
        {...(isDraggable && marker.touches)}
      >
        <MarkerLane style={markerLaneStyle}>
          {isDraggable == false && activeFrame != null && (
            <SlidingPill frame={activeFrame} look={markerStyle} />
          )}

          {isDraggable && isDropShown == false && marker.goal != null && (
            <MovingMarker
              goal={marker.goal}
              radius={Number(markerStyle.borderRadius)}
              raised={false}
              style={{ backgroundColor: markerStyle.backgroundColor }}
              thickness={markerHeight}
              onMove={marker.followMarker}
            />
          )}
        </MarkerLane>

        {tabs.map(function showTab(tab) {
          return (
            <TabBarTabButton
              describeUnread={words.unread}
              isOpen={tab.name == activeName}
              key={tab.name}
              marker={sharedMarker}
              pressedStyle={pressedStyle}
              tab={tab}
              tabStyle={tabStyle}
              onChoose={chooseTab}
              onMeasure={rememberTabFrame}
            >
              {renderFace(readPlace(tab))}
            </TabBarTabButton>
          )
        })}

        {isDropShown &&
          Drop != null &&
          marker.goal != null &&
          row.width > 0 && (
            <Drop
              goal={marker.goal}
              row={row}
              rowStyle={barStyle}
              surface={rowLook?.backgroundColor}
              onMove={marker.followMarker}
            >
              {tabs.map(function showTabAgain(tab) {
                return (
                  <View key={tab.name} style={tabStyle}>
                    {renderFace(readPlace(tab))}
                  </View>
                )
              })}
            </Drop>
          )}
      </View>
    </Entrance>
  )
}

interface TabBarTabButtonProps {
  children: ReactNode
  describeUnread: DescribeUnread
  isOpen: boolean
  marker: MarkerChoices | null
  onChoose: (nextName: string) => void
  onMeasure: (nextFrame: TabBarFrame) => void
  pressedStyle: StyleProp<ViewStyle>
  tab: TabBarTab
  tabStyle: StyleProp<ViewStyle>
}

function TabBarTabButton({
  children,
  describeUnread,
  isOpen,
  marker,
  onChoose,
  onMeasure,
  pressedStyle,
  tab,
  tabStyle,
}: TabBarTabButtonProps) {
  const markerEvents = marker?.readChoiceEvents(tab.name)

  function handlePress() {
    if (isOpen) {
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

  const { count = null, hasDot = false, label } = tab
  const unreadLabel = readUnreadLabel({ label, count, hasDot, describeUnread })

  return (
    <Pressable
      accessibilityLabel={unreadLabel}
      accessibilityRole="tab"
      aria-selected={isOpen}
      onLayout={handleTabLayout}
      onPress={handlePress}
      onPressIn={markerEvents?.onPressIn}
      onPressOut={markerEvents?.onPressOut}
      onStartShouldSetResponderCapture={
        markerEvents?.onStartShouldSetResponderCapture
      }
      style={function pickTabLook({ pressed }) {
        return [tabStyle, pressed && pressedStyle]
      }}
    >
      {children}
    </Pressable>
  )
}

interface SlidingPillProps {
  frame: TabBarFrame
  look: ViewStyle
}

// The pill without a finger: it slides to the middle of the open tab.
function SlidingPill({ frame, look }: SlidingPillProps) {
  const timeScale = useTimeScale()
  const middle = frame.left + (frame.width - Number(look.width)) / 2
  const shift = useAnimatedValue(middle)
  const hasPlaced = useRef(false)

  useEffect(
    function slideToActiveTab() {
      if (hasPlaced.current == false) {
        hasPlaced.current = true
        return
      }

      const slide = Animated.timing(shift, {
        toValue: middle,
        duration: SLIDE_MILLISECONDS * timeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      slide.start()
    },
    [middle, shift, timeScale],
  )

  return (
    <Animated.View
      pointerEvents="none"
      style={[look, styles.pill, { transform: [{ translateX: shift }] }]}
    />
  )
}

function readActiveTabName(
  tabs: readonly TabBarTab[],
  requestedName: string | null,
): string | null {
  const isKnownName = tabs.some(function hasRequestedName(tab) {
    return tab.name == requestedName
  })

  if (isKnownName) {
    return requestedName
  }

  return tabs[0]?.name ?? null
}

function keepTabBarFrame(
  frames: readonly TabBarFrame[],
  nextFrame: TabBarFrame,
): readonly TabBarFrame[] {
  const isSamePlace = frames.some(function isSameFrame(frame) {
    return (
      frame.name == nextFrame.name &&
      frame.left == nextFrame.left &&
      frame.width == nextFrame.width
    )
  })

  if (isSamePlace) {
    return frames
  }

  const otherFrames = frames.filter(function hasDifferentName(frame) {
    return frame.name != nextFrame.name
  })

  return otherFrames.concat([nextFrame])
}

const styles = StyleSheet.create({
  draggable: {
    ...scrollsUpAndDown,
    userSelect: 'none',
  },
  pill: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
})

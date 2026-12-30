import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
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
  type UnreadCountWords,
} from '../buttons/unread-count-words'
import type { ColorToken, Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { scrollsUpAndDown } from '../device/web-touches'
import { useAnimatedValue } from '../hooks/use-animated-value'
import {
  type MarkerChoices,
  useMarkerChoices,
} from '../hooks/use-marker-choices'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useSelectionMotion } from '../hooks/use-selection-motion'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MarkerLane, MovingMarker } from '../motion/moving-marker'
import { Text } from '../words-and-labels/text'
import { type TabDrop, useIsDropShown } from './tab-drop'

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
  words?: SomeWords<UnreadCountWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
  // A clear drop in front of the tabs, such as GlassDrop from glass-drop.
  drop?: TabDrop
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

interface TabBarTabFaceProps {
  isLast: boolean
  isShownActive: boolean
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
  value,
  defaultValue,
  onValueChange,
  words: passedWords,
  style,
  entrance,
  drop: Drop,
}: TabBarProps) {
  const styles = useStyles(createStyles)
  const words = useWords('unreadCount', englishUnreadCountWords, passedWords)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const selectionMotion = useSelectionMotion()
  const startingName = readStartingName(defaultValue)
  const [requestedName, chooseTab] = useOwnValue(
    value,
    startingName,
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
  const activeFrame = findTabBarFrame(frames, activeName)
  const isDropShown = useIsDropShown(Drop)
  const [row, setRow] = useState({ width: 0, height: 0 })
  // A marker that a finger can carry, the liquid one or the drop.
  const isDraggable = selectionMotion == 'liquid' || isDropShown
  let markerWidth: number | undefined = INDICATOR_WIDTH

  // The drop is as wide as its whole tab.
  if (isDropShown) {
    markerWidth = undefined
  }

  const marker = useMarkerChoices({
    value: activeName,
    onChoose: chooseTab,
    ...(markerWidth != null && { markerWidth }),
  })

  function rememberRow(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setRow({ width, height })
  }

  let shownName = activeName

  if (isDraggable) {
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
        marker={pickSharedMarker(marker, isDraggable)}
        onChoose={chooseTab}
        onMeasure={rememberTabFrame}
        tab={tab}
      />
    )
  }

  // The other direction puts every tab in a new place, and a browser only
  // reports a new size. Drawn anew, they are all measured again.
  return (
    <Entrance preset={entrance} style={[styles.entrance, style]}>
      <View
        accessibilityRole="tablist"
        key={String(isRightToLeft)}
        style={[styles.bar, isDraggable && styles.draggable]}
        onLayout={rememberRow}
        {...(isDraggable && marker.touches)}
      >
        <MarkerLane style={styles.markerLane}>
          {isDraggable == false && <TabBarIndicatorSlot frame={activeFrame} />}

          {isDraggable && isDropShown == false && marker.goal != null && (
            <MovingMarker
              goal={marker.goal}
              radius={design.controlHeightSmall}
              raised={false}
              style={styles.marker}
              thickness={design.controlHeightSmall}
              onMove={marker.followMarker}
            />
          )}
        </MarkerLane>

        {tabs.map(showTab)}

        {isDropShown &&
          Drop != null &&
          marker.goal != null &&
          row.width > 0 && (
            <Drop
              goal={marker.goal}
              row={row}
              rowStyle={styles.bar}
              surface={design.background}
              onMove={marker.followMarker}
            >
              {tabs.map(function showTabAgain(tab) {
                return (
                  <View key={tab.name} style={styles.tab}>
                    <TabBarTabFace
                      isLast={tab == tabs.at(-1)}
                      isShownActive={tab.name == shownName}
                      tab={tab}
                    />
                  </View>
                )
              })}
            </Drop>
          )}
      </View>
    </Entrance>
  )
}

function pickSharedMarker(
  marker: MarkerChoices,
  isDraggable: boolean,
): MarkerChoices | null {
  if (isDraggable) {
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
  const styles = useStyles(createStyles)
  const markerEvents = marker?.readChoiceEvents(tab.name)

  function handlePress() {
    if (isActive) {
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
    if (pressed) {
      return [styles.tab, styles.tabPressed]
    }

    return styles.tab
  }

  const { count, hasDot, label } = tab
  const unreadLabel = readUnreadLabel({ label, count, hasDot, describeUnread })

  return (
    <Pressable
      accessibilityLabel={unreadLabel}
      accessibilityRole="tab"
      aria-selected={isActive}
      onLayout={handleTabLayout}
      onPress={handlePress}
      onPressIn={markerEvents?.onPressIn}
      onPressOut={markerEvents?.onPressOut}
      onStartShouldSetResponderCapture={
        markerEvents?.onStartShouldSetResponderCapture
      }
      style={pickTabLook}
    >
      <TabBarTabFace isLast={isLast} isShownActive={isShownActive} tab={tab} />
    </Pressable>
  )
}

// What a tab shows. The drop draws it once more, without the press.
function TabBarTabFace({ isLast, isShownActive, tab }: TabBarTabFaceProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const iconColor = pickIconColor(isShownActive)
  const labelLook = pickLabelLook(isShownActive, styles)
  const { count, hasDot, label } = tab

  return (
    <>
      <View style={styles.iconSeat}>
        <View style={styles.iconGlyph}>
          <Icon
            color={iconColor}
            height={design.controlHeightExtraSmall}
            name={tab.icon}
            width={design.controlHeightExtraSmall}
          />
          <UnreadCount
            count={count}
            dotStyle={styles.dotPlace}
            hasDot={hasDot}
            style={[styles.countPlace, isLast && styles.lastCountPlace]}
          />
        </View>
      </View>
      <Text numberOfLines={1} style={labelLook}>
        {label}
      </Text>
    </>
  )
}

function TabBarIndicatorSlot({ frame }: TabBarIndicatorSlotProps) {
  if (frame == null) {
    return null
  }

  return <TabBarIndicator frame={frame} />
}

function TabBarIndicator({ frame }: TabBarIndicatorProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const shift = useAnimatedValue(readIndicatorShift(frame))
  const hasPlaced = useRef(false)

  useEffect(
    function slideToActiveTab() {
      const nextShift = readIndicatorShift(frame)

      if (hasPlaced.current == false) {
        hasPlaced.current = true
        return
      }

      playIndicatorSlide(shift, nextShift, timeScale)
    },
    [frame, shift, timeScale],
  )

  const motionLook = readIndicatorMotion(shift)

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.indicator, motionLook]}
    />
  )
}

function readStartingName(
  defaultActiveName: string | undefined,
): string | null {
  if (defaultActiveName == null) {
    return null
  }

  return defaultActiveName
}

function readActiveTabName(
  tabs: readonly TabBarTab[],
  requestedName: string | null,
): string | null {
  if (hasTabName(tabs, requestedName)) {
    return requestedName
  }

  return readFirstTabName(tabs)
}

function hasTabName(tabs: readonly TabBarTab[], name: string | null): boolean {
  if (name == null) {
    return false
  }

  const found = tabs.some(function hasSameName(tab) {
    return tab.name == name
  })

  return found
}

function readFirstTabName(tabs: readonly TabBarTab[]): string | null {
  const firstTab = tabs[0]

  if (firstTab == null) {
    return null
  }

  return firstTab.name
}

function findTabBarFrame(
  frames: readonly TabBarFrame[],
  name: string | null,
): TabBarFrame | null {
  if (name == null) {
    return null
  }

  const found = frames.find(function hasSameName(frame) {
    return frame.name == name
  })

  if (found == null) {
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
    return frame.name != nextFrame.name
  })

  return keepingOtherFrames.concat([nextFrame])
}

function pickIconColor(isActive: boolean): ColorToken {
  if (isActive) {
    return 'foreground'
  }

  return 'mutedForeground'
}

function pickLabelLook(isActive: boolean, styles: Styles) {
  if (isActive) {
    return styles.labelActive
  }

  return styles.labelQuiet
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

const SLIDE_MILLISECONDS = 200

prepareStyles(createStyles)

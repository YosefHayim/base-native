import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import { useDesign } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { ScrollFadeEdges as FadedEdges } from './scroll-fade-edges'
import {
  type EdgePair,
  fitFadeSize,
  pickFadedEdges,
  readScrollRoom,
  type ScrollFadeEdges,
  type ScrollFadeOrientation,
} from './scroll-fade-rules'

export type { ScrollFadeEdges, ScrollFadeOrientation }

// React Native's styles leave these out. React Native Web gives them to the
// browser.
declare module 'react-native' {
  interface ViewStyle {
    scrollPaddingBlock?: number
    scrollPaddingInline?: number
  }
}

// Where a photo lies behind the content, its top and bottom differ.
export interface ScrollFadeColors {
  start: string
  end: string
}

export interface ScrollFadeTrack {
  orientation: ScrollFadeOrientation
  scrolled: Animated.Value
  contentLength: number
  windowLength: number
  // For the list or the ScrollView that you bring yourself.
  listProps: {
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
    onLayout: (event: LayoutChangeEvent) => void
    onContentSizeChange: (width: number, height: number) => void
    scrollEventThrottle: number
  }
}

interface ScrollFadeProps {
  children: ReactNode
  orientation?: ScrollFadeOrientation
  edges?: ScrollFadeEdges
  fadeSize?: number
  // The color behind the content. Only phones need it.
  fadeColor?: string | ScrollFadeColors
  // From useScrollFade, when the children are a list that scrolls by itself.
  track?: ScrollFadeTrack
  // For a screen reader. The keyboard can then scroll it as well.
  label?: string
  contentStyle?: StyleProp<ViewStyle>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const DEFAULT_FADE_SIZE = 40

// Follows a list of your own, such as a FlatList. Spread listProps on it.
export function useScrollFade(
  orientation: ScrollFadeOrientation = 'vertical',
): ScrollFadeTrack {
  const isRightToLeft = useRightToLeft()
  const hasScrolled = useRef(false)
  const [contentLength, setContentLength] = useState(0)
  const [windowLength, setWindowLength] = useState(0)
  const scrolled = useAnimatedValue(0)

  const isHorizontal = orientation == 'horizontal'
  const room = readScrollRoom({ contentLength, windowLength })

  // A phone that reads right to left opens a row at its far end, and says so
  // only after the first scroll.
  useLayoutEffect(
    function startAtTheRight() {
      const startsAtFarEnd =
        isHorizontal && isRightToLeft && Platform.OS != 'web'

      if (startsAtFarEnd && hasScrolled.current == false) {
        scrolled.setValue(room)
      }
    },
    [isHorizontal, isRightToLeft, room, scrolled],
  )

  return {
    orientation,
    scrolled,
    contentLength,
    windowLength,
    listProps: {
      onScroll: function followScroll({ nativeEvent }) {
        const { x, y } = nativeEvent.contentOffset

        hasScrolled.current = true

        if (isHorizontal) {
          scrolled.setValue(x)
          return
        }

        scrolled.setValue(y)
      },
      onLayout: function measureWindow({ nativeEvent }) {
        const { width, height } = nativeEvent.layout

        if (isHorizontal) {
          setWindowLength(width)
          return
        }

        setWindowLength(height)
      },
      onContentSizeChange: function measureContent(width, height) {
        if (isHorizontal) {
          setContentLength(width)
          return
        }

        setContentLength(height)
      },
      scrollEventThrottle: 16,
    },
  }
}

export function ScrollFade({
  children,
  orientation = 'vertical',
  edges = 'both',
  fadeSize = DEFAULT_FADE_SIZE,
  fadeColor,
  track: passedTrack,
  label,
  contentStyle,
  style,
  entrance,
}: ScrollFadeProps) {
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const usualTrack = useScrollFade(orientation)
  const track = passedTrack ?? usualTrack
  const isHorizontal = track.orientation == 'horizontal'
  const fittingSize = fitFadeSize(fadeSize, track.windowLength)
  const faded = pickFadedEdges(edges, {
    orientation: track.orientation,
    isRightToLeft,
  })
  const colors = pickColors(fadeColor ?? design.background, {
    isTurned: isHorizontal && isRightToLeft,
  })

  function showContent() {
    if (passedTrack != null) {
      return children
    }

    return (
      <OwnScroller
        contentStyle={contentStyle}
        fadeSize={fittingSize}
        label={label}
        track={track}
      >
        {children}
      </OwnScroller>
    )
  }

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <FadedEdges
        colors={colors}
        contentLength={track.contentLength}
        countsBackwards={isHorizontal && isRightToLeft && Platform.OS == 'web'}
        fadeSize={fittingSize}
        faded={faded}
        orientation={track.orientation}
        scrolled={track.scrolled}
        windowLength={track.windowLength}
      >
        {showContent()}
      </FadedEdges>
    </Entrance>
  )
}

interface OwnScrollerProps {
  children: ReactNode
  track: ScrollFadeTrack
  fadeSize: number
  label: string | undefined
  contentStyle: StyleProp<ViewStyle>
}

function OwnScroller({
  children,
  track,
  fadeSize,
  label,
  contentStyle,
}: OwnScrollerProps) {
  const isHorizontal = track.orientation == 'horizontal'
  const { onLayout, onContentSizeChange, onScroll } = track.listProps

  // On a phone the fade then follows without a detour through JavaScript.
  function describeScroll() {
    if (isHorizontal) {
      return [{ nativeEvent: { contentOffset: { x: track.scrolled } } }]
    }

    return [{ nativeEvent: { contentOffset: { y: track.scrolled } } }]
  }

  return (
    <Animated.ScrollView
      alwaysBounceHorizontal={false}
      alwaysBounceVertical={false}
      contentContainerStyle={contentStyle}
      horizontal={isHorizontal}
      keyboardShouldPersistTaps="handled"
      nestedScrollEnabled
      onContentSizeChange={onContentSizeChange}
      onLayout={onLayout}
      onScroll={Animated.event(describeScroll(), {
        listener: onScroll,
        useNativeDriver: canUseNativeDriver(),
      })}
      overScrollMode="never"
      scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      style={[styles.scroller, describeFocusRoom(isHorizontal, fadeSize)]}
      {...describeLabel(label)}
    >
      {children}
    </Animated.ScrollView>
  )
}

// What the keyboard reaches next never stops under a fade.
function describeFocusRoom(
  isHorizontal: boolean,
  fadeSize: number,
): ViewStyle | null {
  if (Platform.OS != 'web') {
    return null
  }

  if (isHorizontal) {
    return { scrollPaddingInline: fadeSize }
  }

  return { scrollPaddingBlock: fadeSize }
}

function describeLabel(label: string | undefined) {
  if (label == null) {
    return {}
  }

  if (Platform.OS == 'web') {
    return { 'aria-label': label, role: 'group' as const, tabIndex: 0 as const }
  }

  return { accessibilityLabel: label }
}

function pickColors(
  fadeColor: string | ScrollFadeColors,
  { isTurned }: { isTurned: boolean },
): EdgePair<string> {
  if (typeof fadeColor == 'string') {
    return { first: fadeColor, last: fadeColor }
  }

  if (isTurned) {
    return { first: fadeColor.end, last: fadeColor.start }
  }

  return { first: fadeColor.start, last: fadeColor.end }
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
  },
  // As long as its content, and shorter where there is no room.
  scroller: {
    flexGrow: 0,
    flexShrink: 1,
  },
})

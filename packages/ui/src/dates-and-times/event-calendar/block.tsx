import { useLayoutEffect } from 'react'
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { usePointedAt } from '../../hooks/use-pointed-at'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import type { CarryHandle, CarryTouches } from '../event-carry'
import { type EventTools, useEventHandle } from './handle'
import type { PlacedPiece } from './places'

interface EventBlockProps {
  piece: PlacedPiece
  columnCount: number
  // In points. The words depend on it.
  width: number
  minuteHeight: number
  look: EventBlockLook
  tools: EventTools
  describeTouches: (handle: CarryHandle) => CarryTouches
  onWebClick: (id: string) => void
  onCancel: () => void
}

// A held event leaves a pale trace where it came from.
export type EventBlockLook = 'still' | 'held' | 'trace'

interface BlockPlace {
  top: number
  height: number
  start: number
  width: number
}

export const LOWEST_BLOCK = 20

const SETTLE_MILLISECONDS = 240
const HELD_MILLISECONDS = 90
// Two lines of words are 31 high, and need a little air above and below.
const TIME_LINE_HEIGHT = 36
const DESCRIPTION_HEIGHT = 56
const ROOM_ABOVE_HEIGHT = 44
// The usual width of a letter in a title, and in the smaller words.
const TITLE_LETTER = 7
const SMALL_LETTER = 5.6
const LONGEST_GRIP = 16
const LEAST_TIME_WIDTH = 68
const LEAST_DESCRIPTION_WIDTH = 120
const SHARE_TO_PERCENT = { inputRange: [0, 1], outputRange: ['0%', '100%'] }

// React Native knows only the pointing hand. A browser has a mark for edges.
const RESIZE_CURSOR: object = Platform.select({
  web: { cursor: 'ns-resize' },
  default: {},
})

// A long word is cut at the edge and not broken in the middle.
const WHOLE_WORDS: object = Platform.select({
  web: { overflowWrap: 'normal', wordWrap: 'normal', textOverflow: 'clip' },
  default: {},
})

export function EventBlock({
  piece,
  columnCount,
  width,
  minuteHeight,
  look,
  tools,
  describeTouches,
  onWebClick,
  onCancel,
}: EventBlockProps) {
  const styles = useStyles(createStyles)
  const { event } = piece
  const { writer, now, isChangeable } = tools
  const { isPointedAt, pointerParts } = usePointedAt()
  const isHeld = look == 'held'
  const height = Math.max((piece.to - piece.from) * minuteHeight, LOWEST_BLOCK)

  const placeStyle = useBlockPlace(
    {
      top: piece.from * minuteHeight,
      height,
      start: (piece.column + piece.start) / columnCount,
      width: piece.share / columnCount,
    },
    isHeld,
  )

  const { handleRef, handleParts } = useEventHandle({
    event,
    tools,
    touches: describeTouches({ id: event.id, grip: 'all' }),
    downMove: { dayCount: 0, minutes: tools.step },
    onWebClick,
    onCancel,
  })

  const isPast = now != null && event.to <= now
  const variantLooks = pickVariantLooks(event.variant, styles)
  const innerHeight = height - 2
  // Before the width is measured it is 0, and the first picture leaves out
  // what may not fit.
  const isNarrow = width < LEAST_TIME_WIDTH
  const isShort = innerHeight < TIME_LINE_HEIGHT
  const hasTimeLine = isShort == false && isNarrow == false
  const details = [event.calendar?.name, event.description]
    .filter(function isThere(words) {
      return words != null && words != ''
    })
    .join(' · ')
  const hasDetails =
    innerHeight >= DESCRIPTION_HEIGHT &&
    width >= LEAST_DESCRIPTION_WIDTH &&
    details != ''
  const hasRoomAbove = innerHeight >= ROOM_ABOVE_HEIGHT
  const isTitleTooWide = readWordsWidth(event.title, TITLE_LETTER) > width
  const hasSmallTitle = isNarrow || isShort || isTitleTooWide
  const titleLines = pickTitleLines(innerHeight, hasSmallTitle)

  let timeWords = writer.time(event.from)

  if (isShort) {
    timeWords = writer.shortTime(event.from)
  }

  if (columnCount == 1) {
    timeWords = writer.span(event)
  }

  if (readWordsWidth(timeWords, SMALL_LETTER) > width) {
    timeWords = writer.shortTime(event.from)
  }

  // In one line the time only stands beside a title that leaves room for it.
  const wordsInOneLine = `${event.title} ${timeWords}`
  const hasLineBeside =
    isShort && readWordsWidth(wordsInOneLine, SMALL_LETTER) < width
  const calendarColor = event.calendar?.color
  const lineColor = calendarColor != null && { backgroundColor: calendarColor }
  const isTinted = event.variant == null && calendarColor != null

  return (
    <Animated.View
      {...pointerParts}
      pointerEvents={pickPointerEvents(look)}
      style={[
        styles.place,
        placeStyle,
        isHeld && styles.heldPlace,
        look == 'trace' && styles.trace,
      ]}
    >
      <View
        ref={handleRef}
        style={[
          styles.block,
          isTinted && styles.tintedBlock,
          variantLooks.block,
          (isChangeable || tools.isPressable) && styles.touchable,
          piece.isStart == false && styles.openTop,
          piece.isEnd == false && styles.openBottom,
          isHeld && styles.heldBlock,
        ]}
        {...handleParts}
      >
        {isTinted && <View style={[styles.tint, lineColor]} />}
        <View
          style={[
            styles.line,
            variantLooks.line,
            event.variant != 'primary' && lineColor,
            isPast && styles.pastLine,
          ]}
        />

        <View
          aria-hidden
          style={[
            styles.words,
            hasRoomAbove && styles.wordsWithRoom,
            hasLineBeside && styles.wordsInOneLine,
            isNarrow && styles.narrowWords,
            isPast && styles.pastWords,
          ]}
        >
          <Text
            maxFontSizeMultiplier={1.1}
            numberOfLines={titleLines}
            style={[
              styles.title,
              hasSmallTitle && styles.narrowTitle,
              titleLines > 1 && WHOLE_WORDS,
              variantLooks.title,
            ]}
          >
            {event.title}
          </Text>

          {(hasTimeLine || hasLineBeside) && (
            <Text
              maxFontSizeMultiplier={1.1}
              numberOfLines={1}
              style={[styles.detail, variantLooks.detail]}
            >
              {timeWords}
            </Text>
          )}

          {hasDetails && (
            <Text
              maxFontSizeMultiplier={1.1}
              numberOfLines={2}
              style={[styles.detail, variantLooks.detail]}
            >
              {details}
            </Text>
          )}
        </View>
      </View>

      {isChangeable && (piece.isEnd || isHeld) && look != 'trace' && (
        <View
          aria-hidden
          style={[
            styles.grip,
            { height: Math.min(LONGEST_GRIP, innerHeight / 3) },
            RESIZE_CURSOR,
          ]}
          {...describeTouches({ id: event.id, grip: 'end' })}
        >
          {hasRoomAbove && (isPointedAt || isHeld) && (
            <View
              pointerEvents="none"
              style={[styles.gripSign, variantLooks.gripSign]}
            />
          )}
        </View>
      )}
    </Animated.View>
  )
}

// A title that is wider than its event is written smaller, over as many lines
// as the event is high.
function pickTitleLines(height: number, hasSmallTitle: boolean): number {
  if (hasSmallTitle == false) {
    return 1
  }

  const lineHeight = 14
  const padding = 10
  const linesInside = Math.floor((height - padding) / lineHeight)

  return Math.max(1, Math.min(5, linesInside))
}

// Good enough to choose a layout, without measuring every event.
function readWordsWidth(words: string, widthOfLetter: number): number {
  const widthOfEdges = 20

  return words.length * widthOfLetter + widthOfEdges
}

function pickPointerEvents(look: EventBlockLook) {
  if (look == 'trace') {
    return 'none'
  }

  return 'auto'
}

// Every step of a held event is a short glide, so it seems to click into the
// quarter hours. One that was let go takes a little longer to settle.
function useBlockPlace(place: BlockPlace, isHeld: boolean) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const { top, height, start, width } = place
  const topValue = useAnimatedValue(top)
  const heightValue = useAnimatedValue(height)
  const startValue = useAnimatedValue(start)
  const widthValue = useAnimatedValue(width)

  useLayoutEffect(
    function goToPlace() {
      let duration = SETTLE_MILLISECONDS * timeScale

      if (isHeld) {
        duration = HELD_MILLISECONDS
      }

      if (isMotionReduced) {
        duration = 0
      }

      function glide(value: Animated.Value, toValue: number) {
        return Animated.timing(value, {
          toValue,
          duration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        })
      }

      Animated.parallel([
        glide(topValue, top),
        glide(heightValue, height),
        glide(startValue, start),
        glide(widthValue, width),
      ]).start()
    },
    [
      top,
      height,
      start,
      width,
      isHeld,
      isMotionReduced,
      timeScale,
      topValue,
      heightValue,
      startValue,
      widthValue,
    ],
  )

  return {
    top: topValue,
    height: heightValue,
    start: startValue.interpolate(SHARE_TO_PERCENT),
    width: widthValue.interpolate(SHARE_TO_PERCENT),
  }
}

type BlockLooks = ReturnType<typeof createStyles>

function pickVariantLooks(variant: string | undefined, styles: BlockLooks) {
  if (variant == 'primary') {
    return {
      block: styles.primaryBlock,
      line: styles.noLine,
      title: styles.primaryTitle,
      detail: styles.primaryDetail,
      gripSign: styles.primaryGripSign,
    }
  }

  if (variant == 'outline') {
    return {
      block: styles.outlineBlock,
      line: null,
      title: null,
      detail: null,
      gripSign: null,
    }
  }

  return { block: null, line: null, title: null, detail: null, gripSign: null }
}

function createStyles(design: Design) {
  const radius = Math.min(design.radiusMedium, 8)

  const styles = StyleSheet.create({
    place: {
      position: 'absolute',
      paddingBottom: 2,
      paddingEnd: 3,
    },
    heldPlace: {
      zIndex: 3,
    },
    trace: {
      opacity: 0.4,
    },
    // The background shows as a thin edge where events lie on a line.
    block: {
      flex: 1,
      flexDirection: 'row',
      overflow: 'hidden',
      borderRadius: radius,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    touchable: {
      cursor: 'pointer',
      userSelect: 'none',
    },
    heldBlock: {
      boxShadow: `0 0 0 1px ${design.border}, ${design.panelShadow}`,
    },
    // The side on which it goes on in the next day has no round corners.
    openTop: {
      borderTopStartRadius: 0,
      borderTopEndRadius: 0,
    },
    openBottom: {
      borderBottomStartRadius: 0,
      borderBottomEndRadius: 0,
    },
    // The tint lies on the page color, so it stays clean in light and dark.
    tintedBlock: {
      backgroundColor: design.background,
    },
    primaryBlock: {
      backgroundColor: design.primary,
    },
    outlineBlock: {
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: design.ring,
      backgroundColor: design.background,
    },
    tint: {
      ...StyleSheet.absoluteFill,
      opacity: 0.18,
    },
    line: {
      width: 3,
      marginVertical: 3,
      marginStart: 3,
      borderRadius: 1.5,
      backgroundColor: design.primary,
    },
    noLine: {
      width: 0,
    },
    words: {
      flex: 1,
      minWidth: 0,
      justifyContent: 'center',
      paddingHorizontal: 5,
    },
    wordsWithRoom: {
      justifyContent: 'flex-start',
      paddingTop: 5,
    },
    wordsInOneLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
      gap: 6,
    },
    pastLine: {
      opacity: 0.35,
    },
    pastWords: {
      opacity: 0.6,
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 12.5,
      fontWeight: '600',
      letterSpacing: -0.1,
      lineHeight: 16,
    },
    narrowWords: {
      paddingStart: 3,
      paddingEnd: 0,
    },
    narrowTitle: {
      fontSize: 11,
      letterSpacing: -0.2,
      lineHeight: 14,
    },
    primaryTitle: {
      color: design.primaryForeground,
    },
    detail: {
      color: design.mutedForeground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      lineHeight: 15,
    },
    primaryDetail: {
      color: design.primarySoftForeground,
    },
    grip: {
      position: 'absolute',
      bottom: 2,
      start: 0,
      end: 3,
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingBottom: 3,
      userSelect: 'none',
    },
    gripSign: {
      width: 18,
      height: 3,
      borderRadius: 1.5,
      backgroundColor: design.switchTrack,
    },
    primaryGripSign: {
      backgroundColor: design.primarySoftForeground,
      opacity: 0.5,
    },
  })

  return styles
}

prepareStyles(createStyles)

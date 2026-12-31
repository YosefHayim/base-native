import {
  type ReactNode,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import type { SomeWords } from '../../design/language'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import type { IconName } from '../../icons/icon/icon'
import { Entrance } from '../../motion/entrance/entrance'
import { usePlayingPosition } from '../audio-player/clock'
import {
  findRowMiddle,
  findRowNumber,
  type LyricsLine,
  listRows,
  pickRowLight,
} from './lines'
import { LyricsRowView, type LyricsSize } from './row'
import { englishLyricsWords, type LyricsWords } from './words'

export interface LyricsProps {
  lines: readonly LyricsLine[]
  position: number
  playing?: boolean
  speed?: number
  onSeek?: (seconds: number) => void
  size?: LyricsSize
  label?: string
  words?: SomeWords<LyricsWords>
  style?: StyleProp<ViewStyle>
}

type ScrollMove = NativeSyntheticEvent<NativeScrollEvent>

type LyricsScrollProps = LyricsProps & {
  scrollStyle: StyleProp<ViewStyle>
  unmeasuredStyle: StyleProp<ViewStyle>
  followPlaceStyle: StyleProp<ViewStyle>
  followStyle: StyleProp<ViewStyle>
  pressedFollowStyle: StyleProp<ViewStyle>
  FollowSign: (sign: { arrow: IconName; label: string }) => ReactNode
}

// The rows that follow the song, and the way back after somebody scrolled.
export function LyricsScroll({
  lines,
  position,
  playing = false,
  speed = 1,
  onSeek,
  size = 'md',
  label,
  words: passedWords,
  scrollStyle,
  unmeasuredStyle,
  followPlaceStyle,
  followStyle,
  pressedFollowStyle,
  FollowSign,
}: LyricsScrollProps) {
  const words = useWords('lyrics', englishLyricsWords, {
    ...passedWords,
    lyrics: label ?? passedWords?.lyrics,
  })
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()

  const rows = useMemo(
    function readRows() {
      return listRows(lines)
    },
    [lines],
  )
  const { shown, moveTo } = usePlayingPosition({
    position,
    playing,
    seconds: Infinity,
    speed,
    updatesPerSecond: 40,
  })
  const activeNumber = findRowNumber(rows, shown + LEAD_SECONDS)
  const activeId = rows[activeNumber]?.id

  const scrollRef = useRef<ScrollViewInstance>(null)
  const rowHeights = useRef(new Map<string, number>())
  const scrolledTo = useRef(0)
  const isGliding = useRef(false)
  const restTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [height, setHeight] = useState(0)
  const [isFollowing, setIsFollowing] = useState(true)
  const [isBelow, setIsBelow] = useState(false)
  const glide = useAnimatedValue(0)

  // The empty room above the first row is half as high as the window, so a row
  // stands in the middle when everything above its own middle is scrolled away.
  function findMiddle(rowId: string | undefined): number | null {
    if (height == 0) {
      return null
    }

    return findRowMiddle({ rows, rowId, heights: rowHeights.current })
  }

  function scrollStraightTo(offset: number) {
    scrolledTo.current = offset
    scrollRef.current?.scrollTo({ y: offset, animated: false })
  }

  function bringToMiddle(isAnimated: boolean) {
    const middle = findMiddle(activeId)

    if (middle == null) {
      return
    }

    if (isAnimated == false || isMotionReduced) {
      scrollStraightTo(middle)
      return
    }

    isGliding.current = true
    glide.setValue(scrolledTo.current)

    Animated.timing(glide, {
      toValue: middle,
      duration: GLIDE_MILLISECONDS * timeScale,
      easing: Easing.bezier(0.3, 0, 0.1, 1),
      useNativeDriver: false,
    }).start(function rest({ finished }) {
      if (finished) {
        isGliding.current = false
      }
    })
  }

  useEffect(
    function scrollWithGlide() {
      const listener = glide.addListener(function followGlide({ value }) {
        if (isGliding.current) {
          scrolledTo.current = value
          scrollRef.current?.scrollTo({ y: value, animated: false })
        }
      })

      return function stopScrolling() {
        glide.removeListener(listener)
        clearTimeout(restTimer.current)
      }
    },
    [glide],
  )

  const glideToActiveLine = useEffectEvent(function glideToActiveLine() {
    bringToMiddle(true)
  })

  // biome-ignore lint/correctness/useExhaustiveDependencies: activeId is not read here, another line moves the words
  useEffect(
    function followTheSong() {
      if (isFollowing) {
        glideToActiveLine()
      }
    },
    [activeId, isFollowing],
  )

  function placeAfterLayout() {
    if (isFollowing && isGliding.current == false) {
      bringToMiddle(false)
    }
  }

  const placeInNewHeight = useEffectEvent(placeAfterLayout)

  useEffect(
    function placeAfterHeightChange() {
      if (height > 0) {
        placeInNewHeight()
      }
    },
    [height],
  )

  function startReading() {
    isGliding.current = false
    glide.stopAnimation()
    setIsFollowing(false)
  }

  function followScroll(event: ScrollMove) {
    const offset = event.nativeEvent.contentOffset.y
    const isOwnMove = Math.abs(offset - scrolledTo.current) <= OWN_MOVE_PIXELS

    if (isGliding.current || isOwnMove) {
      return
    }

    scrolledTo.current = offset
    setIsFollowing(false)

    const middle = findMiddle(activeId)

    if (middle != null) {
      setIsBelow(middle > offset)
    }

    clearTimeout(restTimer.current)
    restTimer.current = setTimeout(followWhenNear, REST_MILLISECONDS)
  }

  const latestActiveId = useRef(activeId)

  useEffect(function rememberActive() {
    latestActiveId.current = activeId
  })

  // Scrolled back to the line being sung: no need to press anything.
  function followWhenNear() {
    const middle = findMiddle(latestActiveId.current)

    if (middle == null) {
      return
    }

    if (Math.abs(middle - scrolledTo.current) < NEAR_PIXELS) {
      setIsFollowing(true)
    }
  }

  function followAgain() {
    setIsFollowing(true)
  }

  function rememberHeight(event: LayoutChangeEvent) {
    setHeight(event.nativeEvent.layout.height)
  }

  const rememberRow = useCallback(function rememberRow(
    rowId: string,
    rowHeight: number,
  ) {
    rowHeights.current.set(rowId, rowHeight)
  }, [])

  // The rows stay as they are while the app hands over a new function.
  const latestSeek = useRef(onSeek)

  useEffect(function rememberSeek() {
    latestSeek.current = onSeek
  })

  const jumpTo = useCallback(
    function jumpTo(seconds: number) {
      moveTo(seconds)
      setIsFollowing(true)

      if (latestSeek.current != null) {
        latestSeek.current(seconds)
      }
    },
    [moveTo],
  )

  let handlePress: typeof jumpTo | undefined

  if (onSeek != null) {
    handlePress = jumpTo
  }

  let arrow: IconName = 'arrow-up'

  if (isBelow) {
    arrow = 'arrow-down'
  }

  const webWheel = { onWheel: startReading }

  return (
    <>
      <ScrollView
        accessibilityLabel={words.lyrics}
        contentContainerStyle={{ paddingVertical: height / 2 }}
        onContentSizeChange={placeAfterLayout}
        onLayout={rememberHeight}
        onScroll={followScroll}
        onScrollBeginDrag={startReading}
        ref={scrollRef}
        role="group"
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        style={[scrollStyle, height == 0 && unmeasuredStyle]}
        {...(Platform.OS == 'web' && webWheel)}
      >
        {rows.map(function showRow(row, rowNumber) {
          const isActive = rowNumber == activeNumber
          let rowPosition: number | null = null

          if (isActive) {
            rowPosition = shown
          }

          return (
            <LyricsRowView
              breakLabel={words.musicWithoutWords}
              isActive={isActive}
              key={row.id}
              light={pickRowLight({ rowNumber, activeNumber, isFollowing })}
              onMeasure={rememberRow}
              onPress={handlePress}
              position={rowPosition}
              row={row}
              size={size}
            />
          )
        })}
      </ScrollView>

      {isFollowing == false && (
        <View pointerEvents="box-none" style={followPlaceStyle}>
          <Entrance preset="fade">
            <Pressable
              accessibilityRole="button"
              onPress={followAgain}
              style={function pickFollowLook({ pressed }) {
                return [followStyle, pressed && pressedFollowStyle]
              }}
            >
              <FollowSign arrow={arrow} label={words.backToSong} />
            </Pressable>
          </Entrance>
        </View>
      )}
    </>
  )
}

// A line comes to the middle a moment before it is sung.
const LEAD_SECONDS = 0.25
const GLIDE_MILLISECONDS = 620
const REST_MILLISECONDS = 700
const NEAR_PIXELS = 36
const OWN_MOVE_PIXELS = 2

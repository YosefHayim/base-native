import {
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
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { usePlayingPosition } from './audio-player-clock'
import {
  findRowMiddle,
  findRowNumber,
  type LyricsLine,
  listRows,
  pickRowLight,
} from './lyrics-lines'
import { LyricsRowView, type LyricsSize } from './lyrics-row'

export type { LyricsLine } from './lyrics-lines'
export type { LyricsSize } from './lyrics-row'

interface LyricsProps {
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

interface LyricsWords {
  backToSong: string
  lyrics: string
  musicWithoutWords: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    lyrics: LyricsWords
  }
}

const englishWords = {
  backToSong: 'Back to the song',
  // Only heard, with a screen reader.
  lyrics: 'Lyrics',
  musicWithoutWords: 'Music without words',
}

export function Lyrics({
  lines,
  position,
  playing = false,
  speed = 1,
  onSeek,
  size = 'md',
  label,
  words: passedWords,
  style,
}: LyricsProps) {
  const words = useWords('lyrics', englishWords, {
    ...passedWords,
    lyrics: label ?? passedWords?.lyrics,
  })
  const design = useDesign()
  const styles = useStyles(createStyles)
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
    <View style={[styles.frame, style]}>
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
        style={[SOFT_EDGES, height == 0 && styles.unmeasured]}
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
        <View pointerEvents="box-none" style={styles.followPlace}>
          <Entrance preset="fade">
            <Pressable
              accessibilityRole="button"
              onPress={followAgain}
              style={function pickFollowLook({ pressed }) {
                return [styles.follow, pressed && styles.pressedFollow]
              }}
            >
              <Icon
                color={design.background}
                name={arrow}
                strokeWidth={2}
                width={16}
              />
              <Text style={styles.followWords}>{words.backToSong}</Text>
            </Pressable>
          </Entrance>
        </View>
      )}
    </View>
  )
}

// A line comes to the middle a moment before it is sung.
const LEAD_SECONDS = 0.25
const GLIDE_MILLISECONDS = 620
const REST_MILLISECONDS = 700
const NEAR_PIXELS = 36
const OWN_MOVE_PIXELS = 2

// Only a browser can fade the edges themselves. On a phone the lines grow
// quieter toward them.
const SOFT_EDGES = {
  flex: 1,
  maskImage:
    'linear-gradient(to bottom, transparent, black 18%, black 82%, transparent)',
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      height: 320,
      overflow: 'hidden',
    },
    unmeasured: {
      opacity: 0,
    },
    followPlace: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 12,
      alignItems: 'center',
    },
    follow: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 16,
      borderRadius: 22,
      backgroundColor: design.foreground,
      boxShadow: design.panelShadow,
      userSelect: 'none',
    },
    pressedFollow: {
      transform: [{ scale: 0.96 }],
    },
    followWords: {
      color: design.background,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)

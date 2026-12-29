import {
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { writeDuration } from './duration-text'
import { Icon, type IconName } from './icon'
import {
  countAllWords,
  countSecondsLeft,
  findPlaceInNewText,
  keepInPace,
  type PromptParagraph,
  readOffset,
  readOn,
  readPlaceAtOffset,
  splitParagraphs,
  stopAtLine,
} from './teleprompter-pace'
import { PlaceLine } from './teleprompter-place'
import { ThumbWheel } from './teleprompter-wheel'
import { Text } from './text'
import { readFrameSeconds } from './use-moving-pose'
import { useReducedMotion } from './use-reduced-motion'
import { useRightToLeft } from './use-right-to-left'
import { useWords } from './use-words'
import { neverScrolls } from './web-touches'

export type TeleprompterSize = 'sm' | 'md' | 'lg'

interface TeleprompterWords {
  empty: string
  // Under the number of the wheel, so it has to be short.
  paceUnit: string
  // Only heard, with a screen reader.
  play: string
  pause: string
  startAgain: string
  pace: string
  spokenPace: (wordsPerMinute: number) => string
  place: string
  timeLeft: (time: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    teleprompter: TeleprompterWords
  }
}

const englishWords: TeleprompterWords = {
  empty: 'No text yet',
  paceUnit: 'wpm',
  play: 'Play',
  pause: 'Pause',
  startAgain: 'Start again',
  pace: 'Pace',
  spokenPace: function writePace(wordsPerMinute) {
    return `${wordsPerMinute} words per minute`
  },
  place: 'Place in the text',
  timeLeft: function writeTimeLeft(time) {
    return `${time} left`
  },
}

interface TeleprompterProps {
  text: string
  wordsPerMinute?: number
  defaultWordsPerMinute?: number
  onWordsPerMinuteChange?: (wordsPerMinute: number) => void
  min?: number
  max?: number
  step?: number
  playing?: boolean
  defaultPlaying?: boolean
  onPlayingChange?: (isPlaying: boolean) => void
  onFinish?: () => void
  size?: TeleprompterSize
  mirrored?: boolean
  emptyLabel?: string
  style?: StyleProp<ViewStyle>
}

interface TextDrag {
  startPageY: number
  startOffset: number
  hasMoved: boolean
}

interface SpeechProps {
  paragraphs: readonly PromptParagraph[]
  size: TeleprompterSize
  onMeasure: (paragraphId: string, height: number) => void
}

export function Teleprompter({
  text,
  wordsPerMinute: heldPace,
  defaultWordsPerMinute = 130,
  onWordsPerMinuteChange,
  min = 60,
  max = 240,
  step = 5,
  playing,
  defaultPlaying = false,
  onPlayingChange,
  onFinish,
  size = 'md',
  mirrored = false,
  emptyLabel,
  style,
}: TeleprompterProps) {
  const words = useWords('teleprompter', englishWords, { empty: emptyLabel })
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [ownPace, setOwnPace] = useState(defaultWordsPerMinute)
  const [isOwnPlaying, setIsOwnPlaying] = useState(defaultPlaying)
  const [storedPlace, setPlace] = useState(0)
  const [isHeld, setIsHeld] = useState(false)
  const [heights, setHeights] = useState(NO_HEIGHTS)
  const drag = useRef<TextDrag | null>(null)

  const paragraphs = useMemo(
    function readParagraphs() {
      return splitParagraphs(text)
    },
    [text],
  )
  const [paragraphsBefore, setParagraphsBefore] = useState(paragraphs)
  let place = storedPlace

  // The app handed over another text.
  if (paragraphs != paragraphsBefore) {
    place = findPlaceInNewText({ place, paragraphsBefore, paragraphs })
    setParagraphsBefore(paragraphs)
    setPlace(place)
  }

  const wordCount = countAllWords(paragraphs)
  const scale = { min, max, step }
  const wordsPerMinute = keepInPace(heldPace ?? ownPace, scale)
  const isEmpty = wordCount == 0
  const isAtEnd = isEmpty == false && place == wordCount
  const wantsToPlay = playing ?? isOwnPlaying
  const isReading = wantsToPlay && isAtEnd == false && isEmpty == false

  const { fontSize, lineHeight } = LETTERS[size]
  const textOnScreen = { paragraphs, heights, lineHeight }
  const offset = readOffset({ ...textOnScreen, place })
  const timeLeft = writeDuration(
    Math.ceil(countSecondsLeft({ place, wordsPerMinute, wordCount })),
  )

  function changePlaying(isPlaying: boolean) {
    setIsOwnPlaying(isPlaying)
    onPlayingChange?.(isPlaying)
  }

  const finish = useEffectEvent(function finish() {
    changePlaying(false)
    onFinish?.()
  })

  const isMoving = isReading && isHeld == false

  useEffect(
    function readAlong() {
      if (isMoving == false) {
        return
      }

      let lastFrameTime: number | null = null
      let nextFrame = requestAnimationFrame(moveOn)

      function moveOn(frameTime: number) {
        const passed = readFrameSeconds(lastFrameTime, frameTime)
        // Nobody read while the page was in the background.
        const seconds = Math.min(passed, LONGEST_FRAME_SECONDS)

        lastFrameTime = frameTime
        setPlace(function speak(spokenWords) {
          return readOn({
            place: spokenWords,
            seconds,
            wordsPerMinute,
            wordCount,
          })
        })
        nextFrame = requestAnimationFrame(moveOn)
      }

      return function stopReading() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [isMoving, wordsPerMinute, wordCount],
  )

  useEffect(
    function stopAtTheEnd() {
      // A finger at the end can still go back.
      if (isAtEnd == false || wantsToPlay == false || isHeld) {
        return
      }

      const nextFrame = requestAnimationFrame(function endReading() {
        finish()
      })

      return function forgetTheEnd() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [isAtEnd, wantsToPlay, isHeld],
  )

  function changePace(nextPace: number) {
    setOwnPace(nextPace)
    onWordsPerMinuteChange?.(nextPace)
  }

  function togglePlaying() {
    if (isEmpty) {
      return
    }

    if (isAtEnd) {
      setPlace(0)
      changePlaying(true)
      return
    }

    changePlaying(wantsToPlay == false)
  }

  function holdText(event: GestureResponderEvent) {
    drag.current = {
      startPageY: event.nativeEvent.pageY,
      startOffset: offset,
      hasMoved: false,
    }
    setIsHeld(true)

    // On Android, a list around it would take the finger away without this.
    return true
  }

  function pullText(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    const pulledUp = drag.current.startPageY - event.nativeEvent.pageY

    if (Math.abs(pulledUp) > SHORTEST_PULL) {
      drag.current.hasMoved = true
    }

    if (drag.current.hasMoved) {
      const nextOffset = drag.current.startOffset + pulledUp

      setPlace(readPlaceAtOffset({ ...textOnScreen, offset: nextOffset }))
    }
  }

  // A press without a pull starts or stops the text.
  function releaseText() {
    if (drag.current?.hasMoved == false) {
      togglePlaying()
    }

    loseText()
  }

  function loseText() {
    drag.current = null
    setIsHeld(false)
  }

  const rememberHeight = useCallback(function rememberHeight(
    paragraphId: string,
    height: number,
  ) {
    setHeights(function addHeight(knownHeights) {
      if (knownHeights.get(paragraphId) == height) {
        return knownHeights
      }

      return new Map(knownHeights).set(paragraphId, height)
    })
  }, [])

  // Stays the same between two frames, so a long speech isn't drawn again.
  const speech = useMemo(
    function writeSpeech() {
      return (
        <Speech
          onMeasure={rememberHeight}
          paragraphs={paragraphs}
          size={size}
        />
      )
    },
    [paragraphs, rememberHeight, size],
  )

  const readingDown = lineHeight * LINES_ABOVE
  let shownOffset = offset

  if (isMotionReduced && isHeld == false) {
    shownOffset = stopAtLine({ ...textOnScreen, offset })
  }

  const textPlace = { transform: [{ translateY: readingDown - shownOffset }] }

  return (
    <View style={[looks.prompter, style]}>
      <View style={looks.stage}>
        <View
          onResponderGrant={holdText}
          onResponderMove={pullText}
          onResponderRelease={releaseText}
          onResponderTerminate={loseText}
          onResponderTerminationRequest={keepTouch}
          onStartShouldSetResponder={takeTouch}
          style={[looks.window, mirrored && looks.mirrored]}
        >
          <View style={textPlace}>
            {speech}
            {isEmpty && (
              <Text style={[looks.empty, { fontSize, lineHeight }]}>
                {words.empty}
              </Text>
            )}
          </View>
          <Fades height={readingDown} />
          <ReadingMark down={readingDown + lineHeight / 2} />
        </View>

        <View style={looks.rail}>
          <ThumbWheel
            label={words.pace}
            onChange={changePace}
            scale={scale}
            spokenValue={words.spokenPace(wordsPerMinute)}
            value={wordsPerMinute}
          />
          <View style={looks.pace}>
            <Text
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
              style={looks.paceNumber}
            >
              {wordsPerMinute}
            </Text>
            <Text
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
              style={looks.quiet}
            >
              {words.paceUnit}
            </Text>
          </View>
        </View>
      </View>

      <View style={looks.bar}>
        <Pressable
          accessibilityLabel={pickPlayWords({ words, isReading, isAtEnd })}
          accessibilityRole="button"
          disabled={isEmpty}
          onPress={togglePlaying}
          style={[looks.play, isEmpty && looks.playWithoutText]}
        >
          <PlayMark isAtEnd={isAtEnd} isReading={isReading} />
        </Pressable>

        <PlaceLine
          label={words.place}
          onChange={setPlace}
          onHoldChange={setIsHeld}
          place={place}
          spokenPlace={words.timeLeft(timeLeft)}
          wordCount={wordCount}
        />

        <Text numberOfLines={1} style={looks.time}>
          {timeLeft}
        </Text>
      </View>
    </View>
  )
}

function Speech({ paragraphs, size, onMeasure }: SpeechProps) {
  const looks = useLooks(describeLooks)
  const { fontSize, lineHeight } = LETTERS[size]

  return paragraphs.map(function showParagraph({ id, text }, position) {
    const isLast = position == paragraphs.length - 1

    function handleLayout(event: LayoutChangeEvent) {
      onMeasure(id, event.nativeEvent.layout.height)
    }

    return (
      <View
        key={id}
        onLayout={handleLayout}
        // Air below the last line would push it past the reading line.
        style={isLast == false && { paddingBottom: lineHeight / 2 }}
      >
        <Text style={[looks.speech, { fontSize, lineHeight }]}>{text}</Text>
      </View>
    )
  })
}

// The words come out of the dark and go back into it.
function Fades({ height }: { height: number }) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  // A paint address breaks on the colons that useId puts in.
  const drawingId = useId().replaceAll(':', '')
  const aboveId = `prompter-above-${drawingId}`
  const belowId = `prompter-below-${drawingId}`

  return (
    <>
      <View style={[looks.fade, looks.fadeAbove, { height }]}>
        <Svg height="100%" width="100%">
          <Defs>
            <LinearGradient id={aboveId} x1="0" x2="0" y1="0" y2="1">
              <Stop offset="0" stopColor={design.viewerBackground} />
              <Stop
                offset="0.7"
                stopColor={design.viewerBackground}
                stopOpacity={0.5}
              />
              <Stop
                offset="1"
                stopColor={design.viewerBackground}
                stopOpacity={0}
              />
            </LinearGradient>
          </Defs>
          <Rect fill={`url(#${aboveId})`} height="100%" width="100%" />
        </Svg>
      </View>
      <View style={[looks.fade, looks.fadeBelow]}>
        <Svg height="100%" width="100%">
          <Defs>
            <LinearGradient id={belowId} x1="0" x2="0" y1="0" y2="1">
              <Stop
                offset="0"
                stopColor={design.viewerBackground}
                stopOpacity={0}
              />
              <Stop offset="0.85" stopColor={design.viewerBackground} />
            </LinearGradient>
          </Defs>
          <Rect fill={`url(#${belowId})`} height="100%" width="100%" />
        </Svg>
      </View>
    </>
  )
}

function ReadingMark({ down }: { down: number }) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const isRightToLeft = useRightToLeft()

  return (
    <View
      style={[
        looks.mark,
        { top: down - MARK_HEIGHT / 2 },
        isRightToLeft && looks.mirrored,
      ]}
    >
      <Svg height={MARK_HEIGHT} viewBox="0 0 9 14" width={9}>
        <Path d="M0 0.5 L8 7 L0 13.5 Z" fill={design.viewerInk} />
      </Svg>
    </View>
  )
}

interface PlayState {
  isReading: boolean
  isAtEnd: boolean
}

function PlayMark({ isReading, isAtEnd }: PlayState) {
  const design = useDesign()

  return (
    <Icon
      color={design.viewerBackground}
      height={20}
      name={pickPlayIcon({ isReading, isAtEnd })}
      width={20}
    />
  )
}

function pickPlayIcon({ isReading, isAtEnd }: PlayState): IconName {
  if (isAtEnd) {
    return 'refresh'
  }

  if (isReading) {
    return 'pause'
  }

  return 'play'
}

function pickPlayWords({
  words,
  isReading,
  isAtEnd,
}: PlayState & { words: TeleprompterWords }): string {
  if (isAtEnd) {
    return words.startAgain
  }

  if (isReading) {
    return words.pause
  }

  return words.play
}

function takeTouch() {
  return true
}

function keepTouch() {
  return false
}

const NO_HEIGHTS: ReadonlyMap<string, number> = new Map()
const EDGE_ON_BLACK = 'rgba(255, 255, 255, 0.14)'
const LONGEST_FRAME_SECONDS = 1
const SHORTEST_PULL = 4
const LINES_ABOVE = 1.5
const MARK_HEIGHT = 14

const LETTERS = {
  sm: { fontSize: 20, lineHeight: 28 },
  md: { fontSize: 26, lineHeight: 36 },
  lg: { fontSize: 36, lineHeight: 48 },
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    // A teleprompter is white on black in every theme, so the eyes find the words.
    prompter: {
      width: '100%',
      height: 340,
      overflow: 'hidden',
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.viewerBackground,
      borderWidth: 1,
      borderColor: EDGE_ON_BLACK,
    },
    stage: {
      flex: 1,
      flexDirection: 'row',
    },
    window: {
      flex: 1,
      overflow: 'hidden',
      paddingStart: 24,
      paddingEnd: 8,
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    speech: {
      color: design.viewerInk,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    empty: {
      color: design.viewerInk,
      opacity: 0.6,
    },
    fade: {
      position: 'absolute',
      start: 0,
      end: 0,
      pointerEvents: 'none',
    },
    fadeAbove: {
      top: 0,
    },
    fadeBelow: {
      bottom: 0,
      height: '45%',
    },
    mark: {
      position: 'absolute',
      start: 8,
      pointerEvents: 'none',
    },
    rail: {
      width: 60,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingTop: 12,
    },
    pace: {
      alignItems: 'center',
    },
    paceNumber: {
      color: design.viewerInk,
      fontSize: 17,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 22,
    },
    quiet: {
      color: design.viewerInk,
      fontSize: 12,
      lineHeight: 16,
      opacity: 0.7,
    },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      // Over the edge of the text, where a part of a pixel could stay bright.
      marginTop: -2,
      backgroundColor: design.viewerBackground,
      paddingVertical: 10,
      paddingHorizontal: 12,
    },
    play: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 22,
      backgroundColor: design.viewerInk,
      // The ring of the page is too dark on black.
      outlineColor: design.viewerInk,
    },
    playWithoutText: {
      opacity: design.disabledOpacity,
    },
    time: {
      minWidth: 36,
      color: design.viewerInk,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)

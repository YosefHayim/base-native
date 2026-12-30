import {
  memo,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { writeDuration } from '../dates-and-times/duration-text'
import { KEEP_FINGER } from '../device/keep-finger'
import { readFrameSeconds } from '../hooks/use-moving-pose'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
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

export interface TeleprompterWords {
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
declare module '../design/language' {
  interface WordsOfControls {
    teleprompter: TeleprompterWords
  }
}

// teleprompter-words.ts counts the words of a speech, so these stand here.
const englishTeleprompterWords: TeleprompterWords = {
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

export type TeleprompterSize = 'sm' | 'md' | 'lg'

export interface TeleprompterProps {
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

export function useTeleprompter(
  {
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
    emptyLabel,
  }: TeleprompterProps,
  letters: { lineHeight: number; linesAbove: number },
) {
  const words = useWords('teleprompter', englishTeleprompterWords, {
    empty: emptyLabel,
  })
  const isMotionReduced = useReducedMotion()
  const [currentPace, changePace] = useOwnValue(
    heldPace,
    defaultWordsPerMinute,
    onWordsPerMinuteChange,
  )
  const [wantsToPlay, changePlaying] = useOwnValue(
    playing,
    defaultPlaying,
    onPlayingChange,
  )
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
  const wordsPerMinute = keepInPace(currentPace, scale)
  const isEmpty = wordCount == 0
  const isAtEnd = isEmpty == false && place == wordCount
  const isReading = wantsToPlay && isAtEnd == false && isEmpty == false

  const { lineHeight, linesAbove } = letters
  const textOnScreen = { paragraphs, heights, lineHeight }
  const offset = readOffset({ ...textOnScreen, place })
  const timeLeft = writeDuration(
    Math.ceil(countSecondsLeft({ place, wordsPerMinute, wordCount })),
  )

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

    return KEEP_FINGER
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

  const readingDown = lineHeight * linesAbove
  let shownOffset = offset

  if (isMotionReduced && isHeld == false) {
    shownOffset = stopAtLine({ ...textOnScreen, offset })
  }

  return {
    words,
    paragraphs,
    place,
    wordCount,
    scale,
    wordsPerMinute,
    isEmpty,
    isAtEnd,
    isReading,
    timeLeft,
    readingDown,
    textPlace: { transform: [{ translateY: readingDown - shownOffset }] },
    playWords: pickPlayWords({ words, isReading, isAtEnd }),
    textTouches: {
      onResponderGrant: holdText,
      onResponderMove: pullText,
      onResponderRelease: releaseText,
      onResponderTerminate: loseText,
      onResponderTerminationRequest: keepTouch,
      onStartShouldSetResponder: takeTouch,
    },
    changePace,
    setPlace,
    setIsHeld,
    togglePlaying,
    rememberHeight,
  }
}

interface SpeechProps {
  paragraphs: readonly PromptParagraph[]
  textStyle: StyleProp<TextStyle>
  lineHeight: number
  onMeasure: (paragraphId: string, height: number) => void
}

function SpeechParagraphs({
  paragraphs,
  textStyle,
  lineHeight,
  onMeasure,
}: SpeechProps) {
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
        <Text style={textStyle}>{text}</Text>
      </View>
    )
  })
}

// Drawn again only when its props change, not between two frames.
export const Speech = memo(SpeechParagraphs)

function pickPlayWords({
  words,
  isReading,
  isAtEnd,
}: {
  words: TeleprompterWords
  isReading: boolean
  isAtEnd: boolean
}): string {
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
const LONGEST_FRAME_SECONDS = 1
const SHORTEST_PULL = 4

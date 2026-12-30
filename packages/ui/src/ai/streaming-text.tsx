import { type ReactNode, useEffect, useEffectEvent, useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text'
import {
  countReadyWords,
  moveFlow,
  pickFrontAfterChange,
  readWordOpacity,
  type StreamingTextStatus,
  splitWords,
  type WordFlow,
} from './streaming-text-pace'

export type { StreamingTextStatus } from './streaming-text-pace'

export type StreamingTextSize = 'sm' | 'md' | 'lg'

interface StreamingTextProps {
  text: string
  status?: StreamingTextStatus
  instant?: boolean
  wordsPerSecond?: number
  onFinish?: (shownText: string) => void
  renderText?: (shownText: string, isArriving: boolean) => ReactNode
  size?: StreamingTextSize
  style?: StyleProp<ViewStyle>
}

interface SoftWordsProps {
  words: readonly string[]
  // The seconds since each of the last words came out.
  ages: readonly number[]
  lettersLook: StyleProp<TextStyle>
}

export function StreamingText({
  text,
  status = 'done',
  instant: isInstant = false,
  wordsPerSecond = 14,
  onFinish,
  renderText,
  size = 'md',
  style,
}: StreamingTextProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const words = splitWords(text)
  const readyCount = countReadyWords(words, status)

  const [flow, setFlow] = useState<WordFlow>(function pickFirstFlow() {
    // An answer from last week is simply there. Only a new one arrives.
    if (status != 'streaming') {
      return { ...RESTING_FLOW, front: words.length }
    }

    return RESTING_FLOW
  })
  const [textBefore, setTextBefore] = useState(text)
  const [isTapped, setIsTapped] = useState(false)
  const [stoppedCount, setStoppedCount] = useState<number | null>(null)

  if (text != textBefore) {
    const front = pickFrontAfterChange({ textBefore, text, front: flow.front })

    setTextBefore(text)

    if (front != flow.front) {
      setFlow({ ...RESTING_FLOW, front })
      setIsTapped(false)
      setStoppedCount(null)
    }
  }

  const isEverythingShown = isInstant || isTapped || isMotionReduced
  const flowCount = Math.min(Math.floor(flow.front), readyCount)
  const shownCount = pickShownCount({
    isEverythingShown,
    flowCount,
    readyCount,
    stoppedCount,
  })

  if (status == 'stopped' && stoppedCount == null) {
    setStoppedCount(shownCount)
  }

  if (status != 'stopped' && stoppedCount != null) {
    setStoppedCount(null)
  }

  const lastCount = stoppedCount ?? readyCount
  const ages = pickAges(flow, isEverythingShown)
  const isMoving = shownCount < lastCount || ages.length > 0
  const isArriving = status == 'streaming' || isMoving
  const shownWords = words.slice(0, shownCount)
  const shownText = shownWords.join('')

  const drawNext = useEffectEvent(function drawNext(seconds: number) {
    const plan = { status, lastCount, wordsPerSecond }

    setFlow(moveFlow(flow, plan, seconds))
  })

  useEffect(
    function keepPace() {
      if (isMoving == false) {
        return
      }

      let drawnAt: number | null = null
      let nextFrame = requestAnimationFrame(drawNextFrame)

      function drawNextFrame(now: number) {
        // After a pause in another tab the words don't all come at once.
        const seconds = Math.min((now - (drawnAt ?? now)) / 1000, 0.1)

        drawnAt = now
        drawNext(seconds)
        nextFrame = requestAnimationFrame(drawNextFrame)
      }

      return function stopDrawing() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [isMoving],
  )

  const tellTheEnd = useEffectEvent(function tellTheEnd() {
    onFinish?.(shownText)
  })

  const [hasArrived, setHasArrived] = useState(isArriving)

  if (isArriving && hasArrived == false) {
    setHasArrived(true)
  }

  useEffect(
    function endOnce() {
      if (hasArrived && isArriving == false) {
        tellTheEnd()
      }
    },
    [hasArrived, isArriving],
  )

  function canTakeTap() {
    return isMoving
  }

  function showEverything() {
    setIsTapped(true)
  }

  return (
    <View
      accessibilityLiveRegion={pickLiveRegion(isArriving)}
      aria-busy={isArriving}
      onResponderRelease={showEverything}
      onStartShouldSetResponder={canTakeTap}
      style={style}
    >
      {renderText?.(shownText, isArriving)}

      {renderText == null && (
        <SoftWords
          ages={ages}
          lettersLook={pickLetters(size, styles)}
          words={shownWords}
        />
      )}
    </View>
  )
}

function SoftWords({ words, ages, lettersLook }: SoftWordsProps) {
  const styles = useStyles(createStyles)
  const settledCount = Math.max(words.length - ages.length, 0)
  const settledWords = words.slice(0, settledCount).join('')
  const softWords = words.slice(settledCount)

  return (
    <Text style={[styles.words, lettersLook]}>
      {settledWords}
      {softWords.map(function showWord(word, place) {
        const inkLook = { opacity: readWordOpacity(ages[place] ?? 0) }
        const wordKey = String(settledCount + place)

        return (
          <Text key={wordKey} style={inkLook}>
            {word}
          </Text>
        )
      })}
    </Text>
  )
}

interface CountChoice {
  isEverythingShown: boolean
  flowCount: number
  readyCount: number
  stoppedCount: number | null
}

function pickShownCount({
  isEverythingShown,
  flowCount,
  readyCount,
  stoppedCount,
}: CountChoice): number {
  if (stoppedCount != null) {
    return stoppedCount
  }

  if (isEverythingShown) {
    return readyCount
  }

  return flowCount
}

function pickAges(
  flow: WordFlow,
  isEverythingShown: boolean,
): readonly number[] {
  if (isEverythingShown) {
    return []
  }

  return flow.ages
}

// Said once, as a whole. Word by word nobody could follow it.
function pickLiveRegion(isArriving: boolean): 'none' | 'polite' {
  if (isArriving) {
    return 'none'
  }

  return 'polite'
}

const RESTING_FLOW: WordFlow = { front: 0, speed: 0, ages: [] }
const LINE_HEIGHT_SHARE = 1.55

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    words: {
      color: design.foreground,
    },
    small: {
      fontSize: design.labelSize,
      lineHeight: design.labelSize * LINE_HEIGHT_SHARE,
    },
    medium: {
      fontSize: design.bodySize,
      lineHeight: design.bodySize * LINE_HEIGHT_SHARE,
    },
    large: {
      fontSize: design.titleSize,
      lineHeight: design.titleSize * LINE_HEIGHT_SHARE,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickLetters(size: StreamingTextSize, styles: Styles) {
  switch (size) {
    case 'sm':
      return styles.small

    case 'md':
      return styles.medium

    case 'lg':
      return styles.large
  }
}

prepareStyles(createStyles)

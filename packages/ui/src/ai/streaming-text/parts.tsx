// How streaming text arrives. How it looks is in streaming-text.tsx.
import { type ReactNode, useEffect, useEffectEvent, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

import { useReducedMotion } from '../hooks/use-reduced-motion'
import {
  countReadyWords,
  moveFlow,
  pickFrontAfterChange,
  type StreamingTextStatus,
  splitWords,
  type WordFlow,
} from './streaming-text-pace'

export type StreamingTextSize = 'sm' | 'md' | 'lg'

export interface StreamingTextProps {
  text: string
  status?: StreamingTextStatus
  instant?: boolean
  wordsPerSecond?: number
  onFinish?: (shownText: string) => void
  renderText?: (shownText: string, isArriving: boolean) => ReactNode
  size?: StreamingTextSize
  style?: StyleProp<ViewStyle>
}

export type StreamingTextState = ReturnType<typeof useStreamingText>

interface StreamingTextBoxProps {
  stream: StreamingTextState
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface CountChoice {
  isEverythingShown: boolean
  flowCount: number
  readyCount: number
  stoppedCount: number | null
}

const RESTING_FLOW: WordFlow = { front: 0, speed: 0, ages: [] }

export function useStreamingText({
  text,
  status = 'done',
  instant: isInstant = false,
  wordsPerSecond = 14,
  onFinish,
}: StreamingTextProps) {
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

  function showEverything() {
    setIsTapped(true)
  }

  return {
    shownWords,
    shownText,
    ages,
    isMoving,
    isArriving,
    showEverything,
  }
}

// A tap shows the rest at once.
export function StreamingTextBox({
  stream,
  style,
  children,
}: StreamingTextBoxProps) {
  function canTakeTap() {
    return stream.isMoving
  }

  return (
    <View
      accessibilityLiveRegion={pickLiveRegion(stream.isArriving)}
      aria-busy={stream.isArriving}
      onResponderRelease={stream.showEverything}
      onStartShouldSetResponder={canTakeTap}
      style={style}
    >
      {children}
    </View>
  )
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

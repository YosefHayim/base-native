import { useEffect, useState } from 'react'
import { Animated } from 'react-native'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { glideEase } from '../../hooks/use-glide'
import { useTimeScale } from '../../hooks/use-reduced-motion'

export interface FoldHeights {
  // Null until it was on the screen once.
  question: number | null
  receipt: number | null
}

export interface AnswerPlace {
  // From the left edge of the prompt, as the phone measures it.
  x: number
  y: number
  width: number
}

interface AnswerInPrompt {
  answer: AnswerPlace
  promptWidth: number
  isRightToLeft: boolean
}

interface FoldChange {
  isDone: boolean
  heights: FoldHeights
}

interface Fold {
  // 0 is the question, 1 is the receipt.
  progress: Animated.Value
  isMoving: boolean
}

// The prompt folds from the question to the receipt and back. Both have to be
// measured before anything moves.
export function useFold({ isDone, heights }: FoldChange): Fold {
  const timeScale = useTimeScale()
  const [followedDone, setFollowedDone] = useState(isDone)
  const [isMoving, setIsMoving] = useState(false)
  const progress = useAnimatedValue(Number(isDone))

  if (followedDone != isDone) {
    setFollowedDone(isDone)
    setIsMoving(true)
  }

  const areBothMeasured = heights.question != null && heights.receipt != null

  useEffect(
    function foldOrUnfold() {
      if (isMoving == false || areBothMeasured == false) {
        return
      }

      const folding = Animated.timing(progress, {
        toValue: Number(isDone),
        duration: FOLD_MILLISECONDS * timeScale,
        easing: glideEase,
        // A height cannot move on the native driver.
        useNativeDriver: false,
      })

      folding.start(function rest({ finished }) {
        if (finished) {
          setIsMoving(false)
        }
      })

      return function stopFolding() {
        folding.stop()
      }
    },
    [areBothMeasured, isDone, isMoving, progress, timeScale],
  )

  return { progress, isMoving }
}

// The heights at the start and at the end of the fold. One that was never on the
// screen counts as the other, so nothing jumps before it is measured.
export function readFoldedHeights({ question, receipt }: FoldHeights) {
  const knownHeight = question ?? receipt ?? 0

  return {
    questionHeight: question ?? knownHeight,
    receiptHeight: receipt ?? knownHeight,
  }
}

// How far the button stands from the edge where the lines begin.
export function readAnswerStart({
  answer,
  promptWidth,
  isRightToLeft,
}: AnswerInPrompt): number {
  if (isRightToLeft) {
    return promptWidth - answer.x - answer.width
  }

  return answer.x
}

const FOLD_MILLISECONDS = 420

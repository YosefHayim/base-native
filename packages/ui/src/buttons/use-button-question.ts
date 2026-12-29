import {
  type ComponentRef,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react'
import { AccessibilityInfo, Platform, type View } from 'react-native'

import { watchElsewhere } from '../device/leave-elsewhere'
import { rememberFocus } from '../device/loading-cover-focus'

type ViewInstance = ComponentRef<typeof View>

interface ButtonQuestionSettings {
  buttonNode: RefObject<ViewInstance | null>
  // The label and the words of the question. Null when there is nothing to ask.
  subject: string | null
  // The two answers are measured before they can be pressed.
  hasAnswers: boolean
}

// Holds the question of a button that asks before it runs. The question belongs
// to what the button does now, and never waits for something else.
export function useButtonQuestion({
  buttonNode,
  subject,
  hasAnswers,
}: ButtonQuestionSettings) {
  const safeAnswerNode = useRef<ViewInstance>(null)
  const canAnswer = useRef(false)
  const [askedSubject, setAskedSubject] = useState<string | null>(null)
  const isAsking = askedSubject != null && askedSubject == subject

  if (askedSubject != null && isAsking == false) {
    setAskedSubject(null)
  }

  useEffect(
    function takeAnswersAfterADoublePress() {
      canAnswer.current = false

      if (isAsking == false) {
        return
      }

      const answerTimer = setTimeout(function takeAnswers() {
        canAnswer.current = true
      }, DOUBLE_PRESS_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(answerTimer)
      }
    },
    [isAsking],
  )

  useEffect(
    function takeBackAfterACalmTime() {
      if (isAsking == false) {
        return
      }

      const calmTimer = setTimeout(function endCalmTime() {
        setAskedSubject(null)
      }, CALM_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(calmTimer)
      }
    },
    [isAsking],
  )

  useEffect(
    function takeBackWhenLeft() {
      if (isAsking == false) {
        return
      }

      return watchElsewhere(buttonNode.current, function leave() {
        setAskedSubject(null)
      })
    },
    [buttonNode, isAsking],
  )

  // Under the focus the button has just become the answer that can't be undone.
  useEffect(
    function moveFocusToTheSafeAnswer() {
      if (isAsking == false || hasAnswers == false) {
        return
      }

      const giveFocusBack = rememberFocus()

      focusOn(safeAnswerNode.current)

      return giveFocusBack
    },
    [isAsking, hasAnswers],
  )

  return {
    isAsking,
    safeAnswerNode,
    ask() {
      setAskedSubject(subject)
    },
    takeBack() {
      setAskedSubject(null)
    },
    // The second half of a double press is not an answer. It has only brought
    // the focus back to the button.
    refuseDoublePress(): boolean {
      if (canAnswer.current) {
        return false
      }

      focusOn(safeAnswerNode.current)

      return true
    },
  }
}

function focusOn(target: ViewInstance | null) {
  if (target == null) {
    return
  }

  if (Platform.OS == 'web') {
    target.focus()
    return
  }

  AccessibilityInfo.sendAccessibilityEvent(target, 'focus')
}

const DOUBLE_PRESS_MILLISECONDS = 400
const CALM_MILLISECONDS = 10_000

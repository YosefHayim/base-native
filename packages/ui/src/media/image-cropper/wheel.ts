import { type RefObject, useEffect, useRef } from 'react'
import { Platform } from 'react-native'

interface WheelEvent {
  clientX: number
  clientY: number
  deltaY: number
  ctrlKey: boolean
  preventDefault: () => void
}

// The little of a browser element that a phone's type list leaves out.
interface PageElement {
  addEventListener: (
    name: 'wheel',
    listener: (event: WheelEvent) => void,
    options: { passive: boolean },
  ) => void
  removeEventListener: (
    name: 'wheel',
    listener: (event: WheelEvent) => void,
  ) => void
  getBoundingClientRect: () => { left: number; top: number }
}

export interface WheelTurn {
  growth: number
  stageX: number
  stageY: number
  isPinch: boolean
}

// Answers whether the turn was used. If not, the page scrolls as always.
type WheelAnswer = (turn: WheelTurn) => boolean

const PINCH_SPEED = 0.01
const WHEEL_SPEED = 0.002

export function useWheel(stageRef: RefObject<unknown>, answer: WheelAnswer) {
  const latestAnswer = useRef(answer)

  useEffect(function keepLatestAnswer() {
    latestAnswer.current = answer
  })

  // React listens to the wheel in a way that cannot stop the page's scroll.
  useEffect(
    function listenToWheel() {
      const stage = stageRef.current

      if (Platform.OS != 'web' || isPageElement(stage) == false) {
        return
      }

      const element = stage

      function answerWheel(event: WheelEvent) {
        const place = element.getBoundingClientRect()

        const wasUsed = latestAnswer.current({
          growth: Math.exp(-event.deltaY * pickSpeed(event.ctrlKey)),
          stageX: event.clientX - place.left,
          stageY: event.clientY - place.top,
          isPinch: event.ctrlKey,
        })

        if (wasUsed) {
          event.preventDefault()
        }
      }

      element.addEventListener('wheel', answerWheel, { passive: false })

      return function stopListening() {
        element.removeEventListener('wheel', answerWheel)
      }
    },
    [stageRef],
  )
}

// Two fingers on a trackpad arrive as a wheel with Control.
function pickSpeed(isPinch: boolean) {
  if (isPinch) {
    return PINCH_SPEED
  }

  return WHEEL_SPEED
}

function isPageElement(node: unknown): node is PageElement {
  return typeof node == 'object' && node != null && 'addEventListener' in node
}

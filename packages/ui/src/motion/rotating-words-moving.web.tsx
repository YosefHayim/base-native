import { useLayoutEffect, useRef } from 'react'
import { View, type ViewInstance } from 'react-native'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { GLIDE, type WordLook, type WordMoveProps } from './rotating-words-move'

interface BrowserLook {
  opacity: number
  transform: string
}

interface MoveTiming {
  delay: number
  duration: number
  easing: string
  fill: 'backwards'
}

interface MovableElement {
  animate: (looks: BrowserLook[], timing: MoveTiming) => { cancel: () => void }
}

// The words change for as long as the page is open, so the browser moves them
// by itself and React draws each change once.
export function WordMove({
  children,
  from,
  to,
  milliseconds,
  delay = 0,
  style,
}: WordMoveProps) {
  const timeScale = useTimeScale()
  const frame = useRef<ViewInstance>(null)
  const firstLook = useRef(from)
  const lastLook = useRef(to)

  // Before the browser paints, or the word would show at its end first.
  useLayoutEffect(
    function moveOnce() {
      const element: unknown = frame.current

      if (isMovable(element) == false) {
        return
      }

      const movement = element.animate(
        [writeLook(firstLook.current), writeLook(lastLook.current)],
        {
          delay: delay * timeScale,
          duration: milliseconds * timeScale,
          easing: `cubic-bezier(${GLIDE.join(', ')})`,
          fill: 'backwards',
        },
      )

      return function stopMoving() {
        movement.cancel()
      }
    },
    [delay, milliseconds, timeScale],
  )

  return (
    <View ref={frame} style={[style, writeLook(to)]}>
      {children}
    </View>
  )
}

function writeLook({ opacity, shift, drop }: WordLook): BrowserLook {
  return { opacity, transform: `translate(${shift}px, ${drop}px)` }
}

function isMovable(element: unknown): element is MovableElement {
  return (
    typeof element == 'object' &&
    element != null &&
    'animate' in element &&
    typeof element.animate == 'function'
  )
}

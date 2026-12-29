import { useEffect, useEffectEvent, useRef } from 'react'

export type LiftedAnswer = ((lifted: boolean) => void) | undefined

// Tells the app when a finger holds the control and when it lets go. An iPhone
// scrolls the page around it along with the finger, and only the app can stop
// that page.
export function useLiftedChange(onLiftedChange: LiftedAnswer) {
  const isLifted = useRef(false)
  const letGoOfPage = useEffectEvent(function letGoOfPage() {
    changeLifted(false)
  })

  // Otherwise the page would stay locked when the control leaves the screen.
  useEffect(function letGoWhenGone() {
    return function freePage() {
      letGoOfPage()
    }
  }, [])

  function changeLifted(lifted: boolean) {
    if (lifted == isLifted.current) {
      return
    }

    isLifted.current = lifted
    onLiftedChange?.(lifted)
  }

  return changeLifted
}

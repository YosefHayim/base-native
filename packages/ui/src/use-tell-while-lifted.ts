import { useEffect, useEffectEvent } from 'react'

import type { LiftedAnswer } from './use-lifted-change'

// Like use-lifted-change, for a control that already knows in its state whether
// a finger holds it. The app also hears the end when the control leaves the
// screen, or the page would stay locked.
export function useTellWhileLifted(
  isLifted: boolean,
  onLiftedChange: LiftedAnswer,
) {
  const tellApp = useEffectEvent(function tellApp(lifted: boolean) {
    onLiftedChange?.(lifted)
  })

  useEffect(
    function tellAboutLift() {
      if (isLifted == false) {
        return
      }

      tellApp(true)

      return function tellAboutEnd() {
        tellApp(false)
      }
    },
    [isLifted],
  )
}

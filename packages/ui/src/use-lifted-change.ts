import { useEffect, useEffectEvent } from 'react'

// An iPhone scrolls the page along with the finger. Only the app can stop that
// page, so it hears when something is held, and when that ends. It also hears
// the end when the control leaves the screen, or the page would stay locked.
export function useLiftedChange(
  isLifted: boolean,
  onLiftedChange: ((lifted: boolean) => void) | undefined,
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

import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

// iPhone: Settings, Accessibility, Reduce Transparency. Android has no such
// setting and always answers no.
export function useReducedTransparency(): boolean {
  const [isReduced, setIsReduced] = useState(false)

  useEffect(function followPhone() {
    AccessibilityInfo.isReduceTransparencyEnabled().then(setIsReduced)

    const subscription = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      setIsReduced,
    )

    return function stopFollowing() {
      subscription.remove()
    }
  }, [])

  return isReduced
}

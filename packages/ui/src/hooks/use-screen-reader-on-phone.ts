import { useEffect, useState } from 'react'
import { AccessibilityInfo, Platform } from 'react-native'

// A browser never tells whether a screen reader runs, and there it reads what
// is see-through too. A phone tells, and it skips what is see-through.
export function useScreenReaderOnPhone(): boolean {
  const [isReaderOn, setIsReaderOn] = useState(false)

  useEffect(function followScreenReader() {
    if (Platform.OS == 'web') {
      return
    }

    AccessibilityInfo.isScreenReaderEnabled().then(setIsReaderOn)

    const subscription = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      setIsReaderOn,
    )

    return function stopFollowing() {
      subscription.remove()
    }
  }, [])

  return isReaderOn
}

// The workings of "what you lose": the numbers run down while the delete button
// is held. How they look is in what-you-lose.tsx.
import { useEffect, useState } from 'react'
import type { Animated, StyleProp, ViewStyle } from 'react-native'

export interface AccountLoss {
  id: string
  count: number
  // What it is, such as photos.
  label: string
}

export interface WhatYouLoseProps {
  losses: readonly AccountLoss[]
  // From 0 to 1, as the delete button is held. Without it, the numbers stand still.
  progress?: Animated.Value | undefined
  // Writes numbers the way people do there, such as he or de-DE.
  locale?: string | undefined
  style?: StyleProp<ViewStyle>
}

// The number runs down while the button is held, and comes back when it is let go.
export function useCountDown(
  count: number,
  progress: Animated.Value | undefined,
) {
  const [countWhileHeld, setCountWhileHeld] = useState(count)

  useEffect(
    function countDownWithHold() {
      if (progress == null) {
        return
      }

      const listenerId = progress.addListener(function follow({ value }) {
        setCountWhileHeld(Math.ceil(count * (1 - value)))
      })

      return function stopFollowing() {
        progress.removeListener(listenerId)
      }
    },
    [count, progress],
  )

  if (progress == null) {
    return count
  }

  return countWhileHeld
}

import { useEffect, useState } from 'react'
import { Animated, Easing } from 'react-native'
import { canUseNativeDriver } from 'touchmade/parts/native-driver'
import { useAnimatedValue } from 'touchmade/parts/use-animated-value'
import { useTimeScale } from 'touchmade/use-reduced-motion'

interface ReceiptPart {
  // The share of the movement in which this part changes.
  startsAt: number
  endsAt: number
  from: number
  to: number
}

export type ReceiptLook = ReturnType<typeof useReceiptLook>

// The receipt comes up out of the place where somebody signed, and passes
// behind the ink. Going back it runs down again, also halfway.
export function useReceiptLook(isDelivered: boolean) {
  const timeScale = useTimeScale()
  const receipt = useAnimatedValue(0)
  const [isPadGone, setIsPadGone] = useState(false)

  useEffect(
    function moveReceipt() {
      const moving = Animated.timing(receipt, {
        toValue: Number(isDelivered),
        duration: RECEIPT_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      moving.start(function rememberEnd({ finished }) {
        if (finished) {
          setIsPadGone(isDelivered)
        }
      })

      return function stopMoving() {
        moving.stop()
      }
    },
    [isDelivered, receipt, timeScale],
  )

  function change({ startsAt, endsAt, from, to }: ReceiptPart) {
    return receipt.interpolate({
      inputRange: [startsAt, endsAt],
      outputRange: [from, to],
      extrapolate: 'clamp',
    })
  }

  const parcelRise = change({ startsAt: 0.35, endsAt: 0.7, from: 0, to: -10 })
  const deliveredRise = change({ startsAt: 0.5, endsAt: 0.9, from: 10, to: 0 })
  const paperGrowth = change({ startsAt: 0, endsAt: 0.8, from: 0.1, to: 1 })
  const checkGrowth = change({ startsAt: 0.7, endsAt: 1, from: 0.4, to: 1 })

  return {
    isPadGone,
    pad: { opacity: change({ startsAt: 0, endsAt: 0.4, from: 1, to: 0 }) },
    ink: { opacity: change({ startsAt: 0, endsAt: 0.02, from: 0, to: 1 }) },
    paper: {
      opacity: change({ startsAt: 0, endsAt: 0.1, from: 0, to: 1 }),
      transform: [{ scaleY: paperGrowth }],
    },
    parcel: {
      opacity: change({ startsAt: 0.35, endsAt: 0.6, from: 1, to: 0 }),
      transform: [{ translateY: parcelRise }],
    },
    delivered: {
      opacity: change({ startsAt: 0.55, endsAt: 0.85, from: 0, to: 1 }),
      transform: [{ translateY: deliveredRise }],
    },
    check: { transform: [{ scale: checkGrowth }] },
  }
}

const RECEIPT_MILLISECONDS = 640

import { type ReactNode, useEffect, useId, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

interface WhenNearProps {
  // Holds the room until the scene is there, so nothing moves.
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// About one screen before it is reached.
const NEAR = '900px'

// Draws a heavy scene only when the reader comes near it. A scene that another
// window width hides is never drawn.
export function WhenNear({ style, children }: WhenNearProps) {
  const placeId = useId()
  const [isAwake, setIsAwake] = useState(false)

  useEffect(
    function waitForReader() {
      const place = document.getElementById(placeId)

      if (place == null) {
        return
      }

      const observer = new IntersectionObserver(
        function wakeWhenNear(places) {
          const isNear = places.some(function isReached(entry) {
            return entry.isIntersecting
          })

          if (isNear) {
            setIsAwake(true)
            observer.disconnect()
          }
        },
        {
          root: document.getElementById('front-page'),
          rootMargin: `${NEAR} 0px`,
        },
      )

      observer.observe(place)

      return function stopWaiting() {
        observer.disconnect()
      }
    },
    [placeId],
  )

  return (
    <View id={placeId} style={style}>
      {isAwake && children}
    </View>
  )
}

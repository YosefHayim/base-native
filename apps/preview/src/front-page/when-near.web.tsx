import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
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
  const placeRef = useRef<ComponentRef<typeof View>>(null)
  const [isAwake, setIsAwake] = useState(false)

  useEffect(function waitForReader() {
    const place = placeRef.current

    if (place instanceof Element == false) {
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
  }, [])

  return (
    <View ref={placeRef} style={style}>
      {isAwake && children}
    </View>
  )
}

import { type ComponentRef, type ReactNode, useRef, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

import { useIsNear } from '@/docs/card-pictures/use-is-near'

interface WhenNearProps {
  // Holds the room until the scene is there, so nothing moves.
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// About one screen before it is reached.
const NEAR = '900px 0px'

// Draws a heavy scene only when the reader comes near it. A scene that another
// window width hides is never drawn.
export function WhenNear({ style, children }: WhenNearProps) {
  const place = useRef<ComponentRef<typeof View>>(null)
  const isNear = useIsNear(place, NEAR)
  const [wasNear, setWasNear] = useState(false)

  // It stays from then on.
  if (isNear && wasNear == false) {
    setWasNear(true)
  }

  return (
    <View ref={place} style={style}>
      {wasNear && children}
    </View>
  )
}

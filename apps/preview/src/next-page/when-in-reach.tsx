import { type ComponentRef, type ReactNode, Suspense, useRef } from 'react'
import { View } from 'react-native'

import { useIsNear } from '@/docs/card-pictures/use-is-near'

interface WhenInReachProps {
  // Holds the room, so nothing moves when the part arrives or leaves.
  height: number
  children: ReactNode
}

// Draws a part only while it is close to the window. Far away it is taken out,
// so nothing moves where nobody looks.
export function WhenInReach({ height, children }: WhenInReachProps) {
  const place = useRef<ComponentRef<typeof View>>(null)
  const isNear = useIsNear(place, '500px 0px')

  return (
    <View ref={place} style={{ minHeight: height }}>
      {isNear && <Suspense fallback={null}>{children}</Suspense>}
    </View>
  )
}

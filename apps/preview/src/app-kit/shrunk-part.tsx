import type { ReactNode } from 'react'
import { View } from 'react-native'

export interface ShrunkPartProps {
  // How wide it is before it gets smaller.
  width: number
  scale: number
  children: ReactNode
}

export function ShrunkPart({ width, scale, children }: ShrunkPartProps) {
  const look = {
    width,
    transform: [{ scale }],
    transformOrigin: 'top left',
  }

  return (
    <View pointerEvents="none" style={look}>
      {children}
    </View>
  )
}

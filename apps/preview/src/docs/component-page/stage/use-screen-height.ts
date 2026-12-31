import { type ComponentRef, useRef } from 'react'
import type { View } from 'react-native'

import { SHORTEST_SCREEN } from './screen-height'

// Only a browser can say how much of a screen is out of sight.
export function useScreenHeight() {
  const screenRef = useRef<ComponentRef<typeof View>>(null)

  return { screenHeight: SHORTEST_SCREEN, screenRef }
}

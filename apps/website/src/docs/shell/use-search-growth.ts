import { type ComponentRef, useRef } from 'react'
import type { View } from 'react-native'

// On a phone app the search opens and closes as it is.
export function useSearchGrowth(onClose: () => void) {
  const panelRef = useRef<ComponentRef<typeof View>>(null)

  return { panelRef, close: onClose }
}

import { createContext, useContext } from 'react'
import { I18nManager, Platform } from 'react-native'

// In its own file, because DirectionProvider uses Entrance and Entrance needs
// to know the direction.
export const SharedDirection = createContext<'ltr' | 'rtl'>('ltr')

// A phone turns the whole app around, and a browser what stands inside
// DirectionProvider.
export function useIsRightToLeft(): boolean {
  const direction = useContext(SharedDirection)

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

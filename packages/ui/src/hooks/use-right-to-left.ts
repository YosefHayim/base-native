import { useContext } from 'react'
import { I18nManager, Platform } from 'react-native'

import { sharedDirection } from '../design/shared-direction'

// A phone follows its own language, the web follows the DirectionProvider.
export function useRightToLeft() {
  const direction = useContext(sharedDirection)

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

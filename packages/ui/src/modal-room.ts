import { useEffect, useState } from 'react'
import {
  Dimensions,
  Keyboard,
  type KeyboardEvent,
  Platform,
  type StyleProp,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native'

import { readStatusBarHeight } from './status-bar-height'

// How much of a modal lies under something else at its edges.
export interface ModalRoom {
  top: number
  bottom: number
  keyboard: number
}

const WHOLE_SCREEN: ModalRoom = { top: 0, bottom: 0, keyboard: 0 }

// On Android the dark cover of a modal reaches under the bars of the phone and
// under the keyboard. What stands on the cover has to stay clear of them.
export function useModalRoom(): ModalRoom {
  const { height: windowHeight } = useWindowDimensions()
  const [keyboardTop, setKeyboardTop] = useState<number | null>(null)

  useEffect(function followKeyboard() {
    if (Platform.OS != 'android') {
      return
    }

    function rememberKeyboard(event: KeyboardEvent) {
      setKeyboardTop(event.endCoordinates.screenY)
    }

    function forgetKeyboard() {
      setKeyboardTop(null)
    }

    const shown = Keyboard.addListener('keyboardDidShow', rememberKeyboard)
    const hidden = Keyboard.addListener('keyboardDidHide', forgetKeyboard)

    return function stopFollowing() {
      shown.remove()
      hidden.remove()
    }
  }, [])

  if (Platform.OS != 'android') {
    return WHOLE_SCREEN
  }

  const screenHeight = Dimensions.get('screen').height
  const top = readStatusBarHeight()

  if (keyboardTop != null) {
    const keyboard = Math.max(screenHeight - keyboardTop, 0)

    return { top, bottom: 0, keyboard }
  }

  // The window is the screen without the bar at the top and the one below.
  const bottom = Math.max(screenHeight - windowHeight - top, 0)

  return { top, bottom, keyboard: 0 }
}

// An empty border moves everything in a card off the bars, whatever padding the
// card has. The card's own color still runs on under the bars.
export function pickBarsLook(
  side: 'top' | 'right' | 'bottom' | 'left',
  { top, bottom }: ModalRoom,
): StyleProp<ViewStyle> {
  const reachesTop = side != 'bottom' && top > 0
  const reachesBottom = side != 'top' && bottom > 0

  return [
    reachesTop && { borderTopWidth: top, borderTopColor: 'transparent' },
    reachesBottom && {
      borderBottomWidth: bottom,
      borderBottomColor: 'transparent',
    },
  ]
}

import { useEffect, useState } from 'react'
import {
  Dimensions,
  Keyboard,
  type KeyboardEvent,
  Platform,
  StatusBar,
  type StyleProp,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native'

import { readPhoneBars } from '../device/status-bar-height'

// How much of a modal lies under something else at its edges.
interface ModalRoom {
  // Whether the dark cover may reach under the bars of the phone.
  coversBars: boolean
  top: number
  bottom: number
  keyboard: number
}

const BESIDE_THE_BARS: ModalRoom = {
  coversBars: false,
  top: 0,
  bottom: 0,
  keyboard: 0,
}

// On Android the dark cover of a modal reaches under the bars of the phone and
// under the keyboard. What stands on the cover has to stay clear of them.
export function useModalRoom(): ModalRoom {
  // Draws again when the phone turns or a bar comes or goes.
  const window = useWindowDimensions()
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
    return BESIDE_THE_BARS
  }

  const screen = Dimensions.get('screen')

  // On its side, a phone can have a bar or a camera at the left or right, and
  // doesn't tell which. There Android itself keeps the modal beside them.
  if (screen.width - window.width >= 1) {
    return BESIDE_THE_BARS
  }

  const bars = readPhoneBars()
  let top = bars.top

  // An app that draws under the bars itself isn't told how high they are.
  if (screen.height == window.height) {
    top = StatusBar.currentHeight ?? 0
  }

  if (keyboardTop != null) {
    const keyboard = Math.max(screen.height - keyboardTop, 0)

    return { coversBars: true, top, bottom: 0, keyboard }
  }

  return { coversBars: true, top, bottom: bars.bottom, keyboard: 0 }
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

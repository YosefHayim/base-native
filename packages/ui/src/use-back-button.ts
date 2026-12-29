import { useEffect, useEffectEvent, useRef } from 'react'
import { BackHandler, Platform } from 'react-native'

import {
  closeLastOpened,
  countOpening,
  joinBackButtonStack,
} from './back-button-stack'

// For what opens on the page itself. Without this, the back button of an
// Android phone leaves the whole screen.
export function useBackButton(isOpen: boolean, onClose: () => void) {
  const close = useEffectEvent(onClose)

  useEffect(
    function listenToBackButton() {
      if (isOpen == false || Platform.OS != 'android') {
        return
      }

      const leaveBackButtonStack = joinBackButtonStack(function closeByBack() {
        close()
      })

      const listener = BackHandler.addEventListener(
        'hardwareBackPress',
        function takeBackPress() {
          close()
          return true
        },
      )

      return function stopListening() {
        listener.remove()
        leaveBackButtonStack()
      }
    },
    [isOpen],
  )
}

// For a Modal: give its onRequestClose what this returns. The phone tells only
// the Modal about the back button, and a list may stand open inside it.
export function useWindowBackButton(isOpen: boolean, onClose: () => void) {
  const openedAt = useRef(0)

  useEffect(
    function rememberOpening() {
      if (isOpen) {
        openedAt.current = countOpening()
      }
    },
    [isOpen],
  )

  return function goBack() {
    closeLastOpened(openedAt.current, onClose)
  }
}

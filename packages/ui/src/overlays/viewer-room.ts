import { useEffect, useState } from 'react'
import { NativeModules, Platform, useWindowDimensions } from 'react-native'

import { useModalRoom } from './use-modal-room'

// The home bar takes this much on every iPhone with a camera cut into its
// screen. Those without one have a status bar of 20 points.
const HOME_BAR_HEIGHT = 34
const PLAIN_STATUS_BAR_HEIGHT = 20

// Only a story that fills the screen reaches under the clock. A framed one and
// a free card stand clear of it already.
export function readStoryTopRoom(fillsScreen: boolean, clockRoom: number) {
  if (fillsScreen) {
    return clockRoom
  }

  return 0
}

// What a viewer that fills the screen has to stay clear of. Android is told by
// the modal. On an iPhone React Native only says how high the status bar is.
export function useViewerRoom() {
  const modalRoom = useModalRoom()
  // Asks again when the phone turns, which hides or brings back the status bar.
  const { width } = useWindowDimensions()
  const [statusBarHeight, setStatusBarHeight] = useState(0)

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new width is the reason to ask again.
  useEffect(
    function askForStatusBarHeight() {
      if (Platform.OS != 'ios') {
        return
      }

      NativeModules['StatusBarManager']?.getHeight(
        function rememberHeight(bar: { height: number }) {
          setStatusBarHeight(bar.height)
        },
      )
    },
    [width],
  )

  if (Platform.OS != 'ios') {
    return modalRoom
  }

  let bottom = 0

  if (statusBarHeight > PLAIN_STATUS_BAR_HEIGHT) {
    bottom = HOME_BAR_HEIGHT
  }

  return { ...modalRoom, top: statusBarHeight, bottom }
}

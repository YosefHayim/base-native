import { useEffect, useState } from 'react'
import { BackHandler, Platform } from 'react-native'
import type { ScreenInsets } from 'touchmade/screen-frame'

import { KitHome } from './kit-home'
import type { KitPiece, KitScreen } from './kit-types'
import { MissingScreen } from './missing-screen'

interface KitAppProps {
  pieces: readonly KitPiece[]
  screens: readonly KitScreen[]
  // The parts of the phone that the camera and the home bar cover.
  insets?: ScreenInsets
  // Opens this screen at the start, with the home screen behind it.
  firstScreen?: string | undefined
}

interface OpenScreen {
  name: string
  id: string | undefined
}

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

// Connects the screens you picked without a package for navigation. An app with
// Expo Router has routes instead.
export function KitApp({
  pieces,
  screens,
  insets = NO_INSETS,
  firstScreen,
}: KitAppProps) {
  // The last one is on top. Without any, the home screen shows.
  const [openScreens, setOpenScreens] = useState<readonly OpenScreen[]>(
    function readFirstScreens() {
      if (firstScreen == null) {
        return []
      }

      return [{ name: firstScreen, id: undefined }]
    },
  )
  const topScreen = openScreens.at(-1)

  function openScreen(name: string, id?: string) {
    setOpenScreens([...openScreens, { name, id }])
  }

  function goBack() {
    setOpenScreens(openScreens.slice(0, -1))
  }

  function goHome() {
    setOpenScreens([])
  }

  useEffect(
    function followBackButtonOfAndroid() {
      if (Platform.OS != 'android') {
        return
      }

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        function handleBack() {
          if (openScreens.length == 0) {
            return false
          }

          setOpenScreens(openScreens.slice(0, -1))

          return true
        },
      )

      return function stopFollowing() {
        subscription.remove()
      }
    },
    [openScreens],
  )

  if (topScreen == null) {
    return (
      <KitHome
        insets={insets}
        pieces={pieces}
        screens={screens}
        onOpenScreen={openScreen}
      />
    )
  }

  const pickedScreen = screens.find(function isOnTop({ name }) {
    return name == topScreen.name
  })

  if (pickedScreen == null) {
    return (
      <MissingScreen
        insets={insets}
        screenName={topScreen.name}
        onBack={goBack}
      />
    )
  }

  const { Screen } = pickedScreen

  return (
    <Screen
      goBack={goBack}
      goHome={goHome}
      id={topScreen.id}
      insets={insets}
      key={openScreens.length}
      openScreen={openScreen}
    />
  )
}

import { useSyncExternalStore } from 'react'
import { AppState, StyleSheet, View } from 'react-native'

import { Icon } from './icon'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

// Lies over the pictures while another app is in front. It helps, but a phone
// can take its picture for the list of open apps before React Native hears that
// the app left. Only native code, such as expo-screen-capture, is sure.
export function PictureCover() {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const isInFront = useSyncExternalStore(
    followApp,
    readIsInFront,
    isInFrontOnServer,
  )

  if (isInFront) {
    return null
  }

  return (
    <View aria-hidden={true} style={looks.cover}>
      <Icon color={theme.mutedForeground} height={40} name="lock" width={40} />
    </View>
  )
}

function followApp(updateScreen: () => void) {
  const subscription = AppState.addEventListener('change', updateScreen)

  return function stopFollowing() {
    subscription.remove()
  }
}

// An iPhone is inactive while it shows the list of open apps.
function readIsInFront(): boolean {
  return (
    AppState.currentState != 'inactive' && AppState.currentState != 'background'
  )
}

function isInFrontOnServer(): boolean {
  return true
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    cover: {
      ...StyleSheet.absoluteFill,
      zIndex: 10,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
    },
  })

  return looks
}

prepareLooks(describeLooks)

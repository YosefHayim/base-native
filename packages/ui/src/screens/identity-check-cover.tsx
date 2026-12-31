import { useSyncExternalStore } from 'react'
import { AppState, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'

import { LockIcon } from '../icons/single/lock-glyph'

// Lies over the pictures while another app is in front. It hides them on an
// iPhone. Android takes its picture for the list of open apps before React
// Native hears that the app left, so there the app needs expo-screen-capture.
export function PictureCover() {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isInFront = useSyncExternalStore(
    followApp,
    readIsInFront,
    isInFrontOnServer,
  )

  if (isInFront) {
    return null
  }

  return (
    <View aria-hidden={true} style={styles.cover}>
      <LockIcon color={design.mutedForeground} height={40} width={40} />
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    cover: {
      ...StyleSheet.absoluteFill,
      zIndex: 10,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.background,
    },
  })

  return styles
}

prepareStyles(createStyles)

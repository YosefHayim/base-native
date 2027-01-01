import { lazy, Suspense, useMemo, useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Spinner } from 'touchmade/spinner'

import copy from '@/copy/app-kit.json'
import { useReplay } from '@/design-editor/choices/use-replay'
import { defaultSettings } from '@/design-editor/settings'
import { SettingsScope } from '@/design-editor/settings-scope'
import { PhoneStage } from '@/docs/stages/phone-stage'

import type { AppKit } from './kit-address'

// Every example together is a large script, so it comes after the page.
const KitPhoneApp = lazy(async function loadApp() {
  const { KitPhoneApp: LoadedApp } = await import('./kit-phone-app')

  return { default: LoadedApp }
})

interface KitPhoneProps {
  kit: AppKit
  width: number
  // What was just picked, and the phone goes to it.
  pickedName: string | null
  // Another count starts the app on the phone again.
  startCount: number
}

export function KitPhone({
  kit,
  width,
  pickedName,
  startCount,
}: KitPhoneProps) {
  const [feelCount, setFeelCount] = useState(0)
  const progress = useReplay(feelCount, 360)
  const translateX = progress.interpolate({
    inputRange: [0, 0.15, 0.35, 0.55, 0.75, 1],
    outputRange: [0, -4, 4, -3, 2, 0],
  })

  // A computer has no motor, so the phone shakes where a real one would.
  function handleFeel() {
    setFeelCount(feelCount + 1)
  }

  // The phone around the app wears its colors too. It reads from left to right
  // like the page, whatever language the app speaks.
  const phoneSettings = useMemo(
    function createPhoneSettings() {
      return { ...kit.settings, language: defaultSettings.language }
    },
    [kit.settings],
  )

  return (
    <Animated.View
      aria-label={copy.phone}
      role="region"
      style={{ transform: [{ translateX }] }}
    >
      <SettingsScope settings={phoneSettings}>
        <PhoneStage device="iphone" isFull={true} width={width}>
          <SettingsScope
            fillsRoom={true}
            settings={kit.settings}
            onFeel={handleFeel}
          >
            <Suspense fallback={<WaitingGlass />}>
              <KitPhoneApp
                key={`${startCount} ${kit.settings.entrance} ${kit.settings.speed}`}
                pickedName={pickedName}
                picks={kit.picks}
              />
            </Suspense>
          </SettingsScope>
        </PhoneStage>
      </SettingsScope>
    </Animated.View>
  )
}

function WaitingGlass() {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.glass}>
      <Spinner />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    glass: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.background,
    },
  })

  return styles
}

prepareStyles(createStyles)

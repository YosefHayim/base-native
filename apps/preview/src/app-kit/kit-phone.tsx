import { lazy, Suspense } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Spinner } from 'touchmade/spinner'

import copy from '@/copy/app-kit.json'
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
  firstScreen: string | null
  // Another count starts the app on the phone again.
  startCount: number
}

const PHONE_WIDTH_ON_PAGE = 292

export function KitPhone({ kit, firstScreen, startCount }: KitPhoneProps) {
  return (
    <View aria-label={copy.phone} role="region">
      <PhoneStage device="iphone" isFull={true} width={PHONE_WIDTH_ON_PAGE}>
        <SettingsScope settings={kit.settings}>
          <Suspense fallback={<WaitingGlass />}>
            <KitPhoneApp
              firstScreen={firstScreen}
              key={startCount}
              picks={kit.picks}
            />
          </Suspense>
        </SettingsScope>
      </PhoneStage>
    </View>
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

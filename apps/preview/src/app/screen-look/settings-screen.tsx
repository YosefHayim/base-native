import { DirectionProvider } from 'base-native/direction'
import { useLocalSearchParams } from 'expo-router'
import { useWindowDimensions } from 'react-native'

import copy from '@/copy/settings-screen.json'
import { exampleApp } from '@/docs/example-app'
import { PhoneStage } from '@/docs/phone-stage'
import { SettingsExample, useExampleSettings } from '@/docs/settings-example'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const person = { ...copy.person, onPress: exampleApp.opensAnotherScreen }

export default function SettingsLookRoute() {
  const { state, phone } = useLocalSearchParams<{
    state?: string
    phone?: string
  }>()
  const { height } = useWindowDimensions()
  const settings = useExampleSettings()

  let words = {}
  let insets = { top: 47, bottom: 20 }

  // The phone already stands below its own clock.
  if (phone == '1') {
    insets = { top: 0, bottom: 20 }
  }

  if (state == 'german') {
    words = copy.german
  }

  if (state == 'hebrew') {
    words = copy.hebrew
  }

  const screen = (
    <SettingsExample
      insets={insets}
      person={person}
      settings={settings}
      words={words}
    />
  )

  if (phone == '1') {
    return <PhoneStage device="iphone">{screen}</PhoneStage>
  }

  if (state == 'hebrew') {
    return (
      <DirectionProvider direction="rtl" entrance="none" style={{ height }}>
        {screen}
      </DirectionProvider>
    )
  }

  return screen
}

import { DirectionProvider } from 'base-native/direction'
import { HelpScreen } from 'base-native/help-screen'
import { useLocalSearchParams } from 'expo-router'
import { useWindowDimensions } from 'react-native'

import copy from '@/copy/help-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const LOOK_INSETS = { top: 47, bottom: 20 }

function leaveScreen() {}

export default function HelpLookRoute() {
  const { state, phone } = useLocalSearchParams<{
    state?: string
    phone?: string
  }>()

  const { height } = useWindowDimensions()
  let words = {}

  if (state == 'german') {
    words = copy.german
  }

  if (state == 'hebrew') {
    words = copy.hebrew
  }

  if (phone == '1') {
    return (
      <PhoneStage device="iphone">
        <HelpScreen
          questions={copy.questions}
          onBack={leaveScreen}
          onContact={leaveScreen}
        />
      </PhoneStage>
    )
  }

  const screen = (
    <HelpScreen
      insets={LOOK_INSETS}
      questions={copy.questions}
      words={words}
      onBack={leaveScreen}
      onContact={leaveScreen}
    />
  )

  if (state == 'hebrew') {
    return (
      <DirectionProvider direction="rtl" entrance="none" style={{ height }}>
        {screen}
      </DirectionProvider>
    )
  }

  return screen
}

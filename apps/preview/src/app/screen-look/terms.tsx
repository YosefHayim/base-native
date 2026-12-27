import { DirectionProvider } from 'base-native/direction'
import { LegalScreen } from 'base-native/legal-screen'
import { useLocalSearchParams } from 'expo-router'
import { useWindowDimensions } from 'react-native'

import copy from '@/copy/legal-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const LOOK_INSETS = { top: 47, bottom: 20 }
const NO_INSETS = { top: 0, bottom: 0 }

function leaveScreen() {}

export default function TermsLookRoute() {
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

  async function answer() {
    if (state == 'waiting') {
      await new Promise(function wait() {})
    }

    if (state == 'wrong') {
      return { message: copy.problem }
    }

    return undefined
  }

  const isOnPhone = phone == '1'

  const screen = (
    <LegalScreen
      {...copy.terms}
      insets={isOnPhone ? NO_INSETS : LOOK_INSETS}
      words={words}
      onAccept={answer}
      onAsk={leaveScreen}
      onBack={leaveScreen}
    />
  )

  if (isOnPhone) {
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

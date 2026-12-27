import { DirectionProvider } from 'base-native/direction'
import { type WelcomePage, WelcomeScreen } from 'base-native/welcome-screen'
import { useLocalSearchParams } from 'expo-router'
import { useWindowDimensions } from 'react-native'

import copy from '@/copy/welcome-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'
import {
  BoardPicture,
  hebrewWelcomePages,
  welcomePages,
} from '@/docs/welcome-pictures-example'

installThemeColors()

function leaveScreen() {}

export default function WelcomeLookRoute() {
  const { state, phone } = useLocalSearchParams<{
    state?: string
    phone?: string
  }>()

  const { height } = useWindowDimensions()

  let pages: WelcomePage[] = welcomePages
  let words = {}
  let insets = { top: 47, bottom: 20 }

  // The drawn phone already keeps its camera and home bar free.
  if (phone != null) {
    insets = { top: 0, bottom: 0 }
  }
  let direction: 'ltr' | 'rtl' = 'ltr'

  if (state == 'german') {
    words = copy.german
    pages = [{ ...copy.german, picture: <BoardPicture /> }]
  }

  if (state == 'hebrew') {
    words = copy.hebrew
    direction = 'rtl'
    pages = hebrewWelcomePages
  }

  const screen = (
    <WelcomeScreen
      insets={insets}
      pages={pages}
      words={words}
      onSignIn={leaveScreen}
      onStart={leaveScreen}
    />
  )

  if (phone != null) {
    return <PhoneStage device="iphone">{screen}</PhoneStage>
  }

  if (direction == 'rtl') {
    return (
      <DirectionProvider direction="rtl" entrance="none" style={{ height }}>
        {screen}
      </DirectionProvider>
    )
  }

  return screen
}

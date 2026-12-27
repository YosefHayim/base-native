import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { PhoneStage } from '../phone-stage'

interface ScreenSampleProps {
  children: ReactNode
}

// A phone that rises into the card: big enough to read what screen it is.
export function ScreenSample({ children }: ScreenSampleProps) {
  return (
    <View inert style={looks.card}>
      <PhoneStage device="iphone" width={PHONE_WIDTH_ON_CARD}>
        {children}
      </PhoneStage>
    </View>
  )
}

const PHONE_WIDTH_ON_CARD = 224
const CARD_HEIGHT = 200

const looks = StyleSheet.create({
  card: {
    height: CARD_HEIGHT,
    alignItems: 'center',
    paddingTop: 22,
    paddingHorizontal: 8,
    overflow: 'hidden',
  },
})

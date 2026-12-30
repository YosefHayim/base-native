import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { PhoneStage } from '@/docs/stages/phone-stage'

interface ScreenCardPictureProps {
  children: ReactNode
}

// A phone that rises into the card: big enough to read what screen it is.
export function ScreenCardPicture({ children }: ScreenCardPictureProps) {
  return (
    <View inert style={styles.card}>
      <PhoneStage device="iphone" width={PHONE_WIDTH_ON_CARD}>
        {children}
      </PhoneStage>
    </View>
  )
}

const PHONE_WIDTH_ON_CARD = 224
const CARD_HEIGHT = 200

const styles = StyleSheet.create({
  card: {
    height: CARD_HEIGHT,
    alignItems: 'center',
    paddingTop: 22,
    paddingHorizontal: 8,
    overflow: 'hidden',
  },
})

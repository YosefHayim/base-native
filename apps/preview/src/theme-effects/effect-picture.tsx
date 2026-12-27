import type { ThemeSpread } from 'base-native/theme-toggle'
import { StyleSheet, View } from 'react-native'

import { ThemeSpreadSign } from '@/docs/theme-spread-sign'

export interface EffectPictureProps {
  spread: ThemeSpread
  // On the clock that all boxes share, so neighbors don't change together.
  startTime: number
  width: number
}

// Only a browser can show both themes at once, so a phone shows the still sign.
export function EffectPicture({ spread }: EffectPictureProps) {
  return (
    <View style={looks.middle}>
      <ThemeSpreadSign size={40} spread={spread} />
    </View>
  )
}

const looks = StyleSheet.create({
  middle: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

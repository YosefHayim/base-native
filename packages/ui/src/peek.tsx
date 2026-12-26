import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

interface PeekProps {
  style?: StyleProp<ViewStyle>
}

export function Peek({ style }: PeekProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.frame, style]} />
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    frame: {
      minHeight: 120,
      borderRadius: theme.radiusExtraLarge,
      backgroundColor: theme.secondary,
    },
  })

  return looks
}

prepareLooks(describeLooks)

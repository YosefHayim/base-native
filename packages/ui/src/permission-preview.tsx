import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

interface PermissionPreviewProps {
  style?: StyleProp<ViewStyle>
}

export function PermissionPreview({ style }: PermissionPreviewProps) {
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

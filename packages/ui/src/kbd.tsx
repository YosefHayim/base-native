import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const KEYCAP_MIN_SIZE = 20

interface KbdProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface KbdGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

const keycapRadius = 4

const looks = StyleSheet.create({
  keycap: {
    minWidth: KEYCAP_MIN_SIZE,
    minHeight: KEYCAP_MIN_SIZE,
    paddingHorizontal: theme.captionGap,
    backgroundColor: theme.secondary,
    borderRadius: keycapRadius,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.captionGap,
    alignSelf: 'flex-start',
  },
  label: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.captionGap,
  },
})

function KbdLabel({ children }: KbdProps) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={looks.label}>{children}</Text>
  }

  return <>{children}</>
}

export function Kbd({ children, style }: KbdProps) {
  return (
    <View style={[looks.keycap, style]}>
      <KbdLabel>{children}</KbdLabel>
    </View>
  )
}

export function KbdGroup({ children, style }: KbdGroupProps) {
  return <View style={[looks.group, style]}>{children}</View>
}

import type { ReactNode } from 'react'
import {
  StyleSheet,
  Text,
  type StyleProp,
  type TextStyle,
} from 'react-native'

import { theme } from './theme'

const looks = StyleSheet.create({
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})

interface LabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
  // Text has no htmlFor prop, so this name stays here and is not forwarded.
  htmlFor?: string
}

export function Label({ children, style }: LabelProps) {
  return <Text style={[looks.label, style]}>{children}</Text>
}

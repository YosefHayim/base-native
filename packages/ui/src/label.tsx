import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, Text, type TextStyle } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

interface LabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
  // Text has no htmlFor prop, so this name stays here and is not forwarded.
  htmlFor?: string
  entrance?: EntrancePreset
}

export function Label({ children, style, entrance = 'rise' }: LabelProps) {
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance}>
      <Text style={[looks.label, style]}>{children}</Text>
    </Entrance>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    label: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)

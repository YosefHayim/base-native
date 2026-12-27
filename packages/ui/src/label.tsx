import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, type TextStyle } from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'

interface LabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
  // Text has no htmlFor prop, so this name stays here and is not forwarded.
  htmlFor?: string
  entrance?: EntrancePreset
}

export function Label({ children, style, entrance }: LabelProps) {
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance}>
      <Text style={[looks.label, style]}>{children}</Text>
    </Entrance>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)

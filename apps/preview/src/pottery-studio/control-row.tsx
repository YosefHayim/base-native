import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'
import { Text } from 'touchmade/text'

interface ControlRowProps {
  label: string
  children: ReactNode
}

export function ControlRow({ label, children }: ControlRowProps) {
  const looks = useLooks(describeLooks)

  return (
    <View aria-label={label} role="group" style={looks.row}>
      <Text style={looks.label}>{label}</Text>
      {children}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.dialogGap,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)

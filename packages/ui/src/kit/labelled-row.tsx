import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'
import { Text } from 'touchmade/text'

interface LabelledRowProps {
  label: string
  children: ReactNode
}

// Words at the start of a line and a control at its end.
export function LabelledRow({ label, children }: LabelledRowProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.row}>
      <Text style={looks.label}>{label}</Text>
      {children}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      minHeight: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.dialogGap,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)

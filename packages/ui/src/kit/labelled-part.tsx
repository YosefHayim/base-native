import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'
import { Text } from 'touchmade/text'

interface LabelledPartProps {
  label: string
  children: ReactNode
}

// A heading with something as wide as the page below it.
export function LabelledPart({ label, children }: LabelledPartProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.part}>
      <Text style={looks.label}>{label}</Text>
      {children}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    part: {
      gap: design.dialogGap,
    },
    label: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
  })

  return looks
}

prepareLooks(describeLooks)

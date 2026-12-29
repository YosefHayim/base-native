import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { BINDING_HEIGHT } from './date-picker-leaf'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'

interface MonthCardProps {
  children: ReactNode
}

// The whole sheet that the leaves are torn from, with the same strip on top.
export function MonthCard({ children }: MonthCardProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.card}>
      <View style={looks.binding} />
      <View style={looks.month}>{children}</View>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    card: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.background,
    },
    binding: {
      height: BINDING_HEIGHT,
      backgroundColor: design.foreground,
    },
    month: {
      padding: design.dialogGap,
    },
  })

  return looks
}

prepareLooks(describeLooks)

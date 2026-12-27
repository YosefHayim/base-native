import { Text } from 'base-native/text'
import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks } from 'base-native/theme-provider'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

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

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.dialogGap,
    },
    label: {
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)

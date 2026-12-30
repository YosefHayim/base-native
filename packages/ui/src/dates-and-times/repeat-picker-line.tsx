import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../words-and-labels/text'
import { SIDE_WIDTH } from './repeat-picker-weeks'

interface RepeatLineProps {
  label: string
  children: ReactNode
}

// One line of the sentence: a word, and the choices that finish it. In a narrow
// place the second choice goes below the first one, and the word stays put.
export function RepeatLine({ label, children }: RepeatLineProps) {
  const looks = useLooks(describeLooks)

  return (
    <View accessibilityLabel={label} role="group" style={looks.line}>
      <Text style={looks.label}>{label}</Text>
      <View style={looks.choices}>{children}</View>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    line: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    label: {
      minWidth: SIDE_WIDTH,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.controlHeight,
    },
    choices: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.actionGap,
    },
  })

  return looks
}

prepareLooks(describeLooks)

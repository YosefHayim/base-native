import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import { SIDE_WIDTH } from './weeks'

interface RepeatLineProps {
  label: string
  children: ReactNode
}

// One line of the sentence: a word, and the choices that finish it. In a narrow
// place the second choice goes below the first one, and the word stays put.
export function RepeatLine({ label, children }: RepeatLineProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessibilityLabel={label} role="group" style={styles.line}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.choices}>{children}</View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)

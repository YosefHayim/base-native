import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Text } from 'touchmade/text'

interface LabelledPartProps {
  label: string
  children: ReactNode
}

// A heading with something as wide as the page below it.
export function LabelledPart({ label, children }: LabelledPartProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.part}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    part: {
      gap: design.dialogGap,
    },
    label: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)

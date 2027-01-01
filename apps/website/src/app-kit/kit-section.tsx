import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'

interface KitSectionProps {
  title: string
  line?: string
  children: ReactNode
}

export function KitSection({ title, line, children }: KitSectionProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.section}>
      <View style={styles.words}>
        <Text aria-level={2} role="heading" style={styles.title}>
          {title}
        </Text>
        {line != null && <Text style={styles.line}>{line}</Text>}
      </View>
      {children}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    section: {
      gap: 14,
    },
    words: {
      gap: 4,
    },
    title: {
      color: design.foreground,
      fontSize: 18,
      fontWeight: '600',
      lineHeight: 26,
    },
    line: {
      maxWidth: 560,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 22,
    },
  })

  return styles
}

prepareStyles(createStyles)

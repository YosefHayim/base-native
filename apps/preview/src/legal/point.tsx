import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import { docsColors } from '@/docs/theme/docs-colors'

import { writeFacts } from './facts'

interface LegalPointProps {
  name: string
  text?: string
  // Links that stand in place of the text.
  children?: ReactNode
}

export function LegalPoint({ name, text, children }: LegalPointProps) {
  return (
    <View role="listitem" style={styles.point}>
      <View style={styles.nameColumn}>
        <Text style={styles.name}>{name}</Text>
      </View>
      <View style={styles.textColumn}>
        {text != null && <Text style={styles.text}>{writeFacts(text)}</Text>}
        {children}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  // The name stands above its text where a window is narrow.
  point: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 24,
    rowGap: 2,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  // Short English words stand at the start of the line, also from right to left.
  nameColumn: {
    width: 176,
    alignItems: 'flex-start',
  },
  textColumn: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 300,
    alignItems: 'flex-start',
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 24,
  },
  text: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 24,
  },
})

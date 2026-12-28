import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import { writeFacts } from './facts'

interface LegalSectionProps {
  title: string
  line: string
  children?: ReactNode
}

export function LegalSection({ title, line, children }: LegalSectionProps) {
  return (
    <View style={looks.section}>
      <View style={looks.heading}>
        <Text aria-level={2} role="heading" style={looks.title}>
          {writeFacts(title)}
        </Text>
        <Text style={looks.line}>{writeFacts(line)}</Text>
      </View>
      {children}
    </View>
  )
}

const looks = StyleSheet.create({
  section: {
    gap: 16,
  },
  heading: {
    alignItems: 'flex-start',
    gap: 6,
  },
  title: {
    color: design.foreground,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 16,
    lineHeight: 26,
  },
})

import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import { PageTitle } from '@/docs/shell/page-title'

import { writeFacts } from './facts'

interface LegalPageProps {
  copy: { title: string; description: string; changed: string }
  children: ReactNode
}

// The description is the short answer, for whoever reads nothing else.
export function LegalPage({ copy, children }: LegalPageProps) {
  return (
    <View style={looks.page}>
      <PageTitle title={copy.title} />

      <View style={looks.heading}>
        <Text aria-level={1} role="heading" style={looks.title}>
          {copy.title}
        </Text>
        <Text style={looks.shortAnswer}>{writeFacts(copy.description)}</Text>
        <Text style={looks.changed}>{copy.changed}</Text>
      </View>

      {children}
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: 760,
    gap: 56,
  },
  heading: {
    alignItems: 'flex-start',
    gap: 12,
  },
  title: {
    color: design.foreground,
    fontSize: 40,
    fontWeight: '600',
    letterSpacing: -1.2,
    lineHeight: 46,
  },
  shortAnswer: {
    color: design.foreground,
    fontSize: 19,
    lineHeight: 30,
  },
  changed: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 20,
  },
})

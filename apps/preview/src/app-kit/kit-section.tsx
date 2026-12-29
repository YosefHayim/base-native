import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'

interface KitSectionProps {
  title: string
  line?: string
  children: ReactNode
}

export function KitSection({ title, line, children }: KitSectionProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.section}>
      <View style={looks.words}>
        <Text aria-level={2} role="heading" style={looks.title}>
          {title}
        </Text>
        {line != null && <Text style={looks.line}>{line}</Text>}
      </View>
      {children}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)

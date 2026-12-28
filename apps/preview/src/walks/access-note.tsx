import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useDesign } from 'touchmade/design-provider'

interface AccessNoteProps {
  title: string
  line: string
  // The ways on.
  children: ReactNode
}

// Stands in the place of the message field, and says why something can't start.
export function AccessNote({ title, line, children }: AccessNoteProps) {
  const design = useDesign()

  return (
    <View
      style={[
        looks.note,
        { backgroundColor: design.card, borderColor: design.border },
      ]}
    >
      <View role="alert" style={looks.words}>
        <Text style={[looks.title, { color: design.foreground }]}>{title}</Text>
        <Text style={[looks.line, { color: design.mutedForeground }]}>
          {line}
        </Text>
      </View>
      <View style={looks.ways}>{children}</View>
    </View>
  )
}

const looks = StyleSheet.create({
  note: {
    gap: 14,
    borderWidth: 1,
    borderRadius: 20,
    borderCurve: 'continuous',
    padding: 16,
  },
  words: {
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  line: {
    fontSize: 14,
    lineHeight: 20,
  },
  ways: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
})

import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/shredder.json'

interface NoteProps {
  title: string
  text: string
}

export function Letter() {
  return (
    <View style={looks.paper}>
      <View style={looks.head}>
        <Text style={looks.company}>{copy.showcase.company}</Text>
        <Text style={looks.date}>{copy.showcase.date}</Text>
      </View>
      <Text style={looks.title}>{copy.showcase.paperTitle}</Text>
      {copy.showcase.lines.map(function showLine(line) {
        return (
          <Text key={line} style={looks.line}>
            {line}
          </Text>
        )
      })}
    </View>
  )
}

export function Note({ title, text }: NoteProps) {
  return (
    <View style={looks.paper}>
      <Text style={looks.title}>{title}</Text>
      <Text style={looks.line}>{text}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  paper: {
    gap: 8,
    padding: 18,
    paddingBottom: 26,
    borderWidth: 1,
    borderColor: design.border,
    borderTopStartRadius: 4,
    borderTopEndRadius: 4,
    backgroundColor: design.card,
  },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  company: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 12,
    fontWeight: '600',
  },
  date: {
    color: design.mutedForeground,
    fontSize: 12,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})

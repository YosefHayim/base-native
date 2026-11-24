import { BackgroundPattern } from 'base-native/background-pattern'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/background-pattern.json'

const patternKinds = [
  { kind: 'grid', caption: copy.grid },
  { kind: 'dots', caption: copy.dots },
  { kind: 'circles', caption: copy.circles },
] as const

function PatternSample({
  caption,
  kind,
}: {
  caption: string
  kind: (typeof patternKinds)[number]['kind']
}) {
  return (
    <View style={looks.cell}>
      <BackgroundPattern kind={kind} />
      <Text style={looks.caption}>{caption}</Text>
    </View>
  )
}

function showPatternSample(pattern: (typeof patternKinds)[number]) {
  return (
    <PatternSample
      key={pattern.kind}
      caption={pattern.caption}
      kind={pattern.kind}
    />
  )
}

export function BackgroundPatternPreview() {
  return <View style={looks.stack}>{patternKinds.map(showPatternSample)}</View>
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
  },
  cell: {
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

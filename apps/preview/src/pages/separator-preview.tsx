import { Separator, type SeparatorOrientation } from 'base-native/separator'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/separator.json'

interface SeparatorSampleProps {
  label: string
  orientation: SeparatorOrientation
}

const SEPARATOR_SAMPLES: readonly SeparatorSampleProps[] = [
  { label: copy.horizontal, orientation: 'horizontal' },
  { label: copy.vertical, orientation: 'vertical' },
]

function SeparatorSample({ label, orientation }: SeparatorSampleProps) {
  const isVertical = orientation == 'vertical'

  if (isVertical) {
    return (
      <View style={looks.row}>
        <Text style={looks.label}>{label}</Text>
        <Separator orientation={orientation} />
      </View>
    )
  }

  return (
    <View style={looks.row}>
      <Text style={looks.label}>{label}</Text>
      <View style={looks.line}>
        <Separator orientation={orientation} />
      </View>
    </View>
  )
}

function showSeparatorSample(sample: SeparatorSampleProps) {
  return (
    <SeparatorSample
      key={sample.orientation}
      label={sample.label}
      orientation={sample.orientation}
    />
  )
}

export function SeparatorPreview() {
  return (
    <View style={looks.stack}>
      {SEPARATOR_SAMPLES.map(showSeparatorSample)}
    </View>
  )
}

const sampleWidth = 240

const looks = StyleSheet.create({
  stack: {
    width: sampleWidth,
    gap: theme.dialogGap,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  line: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

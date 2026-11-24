import { Spinner, type SpinnerSize } from 'base-native/spinner'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/spinner.json'

const looks = StyleSheet.create({
  stack: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  sample: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

interface SpinnerSampleProps {
  caption: string
  label: string | null
  size: SpinnerSize
}

const spinnerSamples: readonly SpinnerSampleProps[] = [
  { caption: copy.small, label: null, size: 'sm' },
  { caption: copy.extraLarge, label: null, size: 'xl' },
  { caption: copy.withLabel, label: copy.loadingLabel, size: 'default' },
]

function showSpinnerSample(sample: SpinnerSampleProps) {
  return (
    <View key={sample.caption} style={looks.sample}>
      <Text style={looks.caption}>{sample.caption}</Text>
      <Spinner label={sample.label} size={sample.size} />
    </View>
  )
}

export function SpinnerPreview() {
  return (
    <View style={looks.stack}>{spinnerSamples.map(showSpinnerSample)}</View>
  )
}

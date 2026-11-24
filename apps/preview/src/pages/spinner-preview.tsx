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
  size: SpinnerSize
}

const SPINNER_SAMPLES: readonly SpinnerSampleProps[] = [
  { caption: copy.small, size: 'sm' },
  { caption: copy.default, size: 'default' },
  { caption: copy.large, size: 'lg' },
  { caption: copy.extraLarge, size: 'xl' },
]

function showSpinnerSample(sample: SpinnerSampleProps) {
  return (
    <View key={sample.caption} style={looks.sample}>
      <Text style={looks.caption}>{sample.caption}</Text>
      <Spinner size={sample.size} />
    </View>
  )
}

export function SpinnerPreview() {
  return (
    <View style={looks.stack}>{SPINNER_SAMPLES.map(showSpinnerSample)}</View>
  )
}

import { Spinner } from 'base-native/spinner'
import { theme } from 'base-native/theme'
import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import copy from '../copy/spinner.json'

const LARGER_SPINNER_SIZE = 24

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
  larger: {
    width: LARGER_SPINNER_SIZE,
    height: LARGER_SPINNER_SIZE,
  },
})

interface SpinnerSampleProps {
  caption: string
  plate: StyleProp<ViewStyle> | null
}

const SPINNER_SAMPLES: readonly SpinnerSampleProps[] = [
  { caption: copy.defaultSize, plate: null },
  { caption: copy.largerSize, plate: looks.larger },
]

interface SpinnerSampleFrameProps {
  caption: string
  children: ReactNode
}

function SpinnerSampleFrame({ caption, children }: SpinnerSampleFrameProps) {
  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{caption}</Text>
      {children}
    </View>
  )
}

function SpinnerSample({ caption, plate }: SpinnerSampleProps) {
  const isDefaultSize = plate == null

  if (isDefaultSize) {
    return (
      <SpinnerSampleFrame caption={caption}>
        <Spinner />
      </SpinnerSampleFrame>
    )
  }

  return (
    <SpinnerSampleFrame caption={caption}>
      <Spinner style={plate} />
    </SpinnerSampleFrame>
  )
}

function showSpinnerSample(sample: SpinnerSampleProps) {
  return (
    <SpinnerSample
      key={sample.caption}
      caption={sample.caption}
      plate={sample.plate}
    />
  )
}

export function SpinnerPreview() {
  return (
    <View style={looks.stack}>{SPINNER_SAMPLES.map(showSpinnerSample)}</View>
  )
}

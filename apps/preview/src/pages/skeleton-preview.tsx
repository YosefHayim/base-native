import { Skeleton } from 'base-native/skeleton'
import { theme } from 'base-native/theme'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import copy from '../copy/skeleton.json'

const PLACEHOLDER_WIDTH = 240
const shortBarHeight = 16
const tallBlockHeight = 80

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
  shortBar: {
    height: shortBarHeight,
    width: PLACEHOLDER_WIDTH,
  },
  tallBlock: {
    height: tallBlockHeight,
    width: PLACEHOLDER_WIDTH,
  },
})

interface SkeletonSampleProps {
  caption: string
  plate: StyleProp<ViewStyle>
}

const SKELETON_SAMPLES: readonly SkeletonSampleProps[] = [
  { caption: copy.shortBar, plate: looks.shortBar },
  { caption: copy.tallBlock, plate: looks.tallBlock },
]

function SkeletonSample({ caption, plate }: SkeletonSampleProps) {
  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{caption}</Text>
      <Skeleton style={plate} />
    </View>
  )
}

function showSkeletonSample(sample: SkeletonSampleProps) {
  return (
    <SkeletonSample
      key={sample.caption}
      caption={sample.caption}
      plate={sample.plate}
    />
  )
}

export function SkeletonPreview() {
  return (
    <View style={looks.stack}>{SKELETON_SAMPLES.map(showSkeletonSample)}</View>
  )
}

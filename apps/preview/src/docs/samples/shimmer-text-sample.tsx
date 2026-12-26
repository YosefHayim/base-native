import { ShimmerText } from 'base-native/shimmer-text'
import { View } from 'react-native'

import copy from '@/copy/shimmer-text.json'

export function ShimmerTextSample() {
  return (
    <View>
      <ShimmerText size="lg">{copy.sampleText}</ShimmerText>
    </View>
  )
}

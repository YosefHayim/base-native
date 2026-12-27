import { View } from 'react-native'
import { ShimmerText } from 'touchmade/shimmer-text'

import copy from '@/copy/shimmer-text.json'

export function ShimmerTextSample() {
  return (
    <View>
      <ShimmerText size="lg">{copy.sampleText}</ShimmerText>
    </View>
  )
}

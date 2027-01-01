import { View } from 'react-native'
import { ShimmerText } from 'touchmade/shimmer-text'

import copy from './words.json'

export function ShimmerTextCardPicture() {
  return (
    <View>
      <ShimmerText size="lg">{copy.sampleText}</ShimmerText>
    </View>
  )
}

import { ShimmerText } from 'base-native/shimmer-text'

import copy from '@/copy/shimmer-text.json'

import { createPlayground } from '../playground-section/playground'

export const shimmerTextPlayground = createPlayground({
  control: ShimmerText,
  apiRows: copy.api,
  importsByPath: { 'base-native/shimmer-text': { ShimmerText } },
  start: <ShimmerText size="lg">{copy.sampleText}</ShimmerText>,
})

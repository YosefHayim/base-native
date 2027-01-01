import { ShimmerText } from 'touchmade/shimmer-text'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const shimmerTextPlayground = createPlayground({
  control: ShimmerText,
  apiRows: copy.api,
  importsByPath: { 'touchmade/shimmer-text': { ShimmerText } },
  start: <ShimmerText size="lg">{copy.sampleText}</ShimmerText>,
})

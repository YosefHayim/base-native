import { ShimmerText } from 'touchmade/shimmer-text'

import copy from '@/copy/shimmer-text.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const shimmerTextPlayground = createPlayground({
  control: ShimmerText,
  apiRows: copy.api,
  importsByPath: { 'touchmade/shimmer-text': { ShimmerText } },
  start: <ShimmerText size="lg">{copy.sampleText}</ShimmerText>,
})

import type { ScaleWeight } from 'touchmade/weighing-scale'

import copy from '@/components/play/weighing-scale/words.json'

const { reasons } = copy

// The last two wait beside the scale until somebody adds them.
export const movingReasons: ScaleWeight[] = [
  { id: 'friends', label: reasons.friends, weight: 3, side: 'start' },
  { id: 'job', label: reasons.job, weight: 4, side: 'end' },
  { id: 'rent', label: reasons.rent, weight: 2, side: 'start' },
  { id: 'sea', label: reasons.sea, weight: 2, side: 'end' },
  { id: 'language', label: reasons.language, weight: 1, side: 'start' },
]

export const phoneReasons: ScaleWeight[] = [
  { id: 'camera', label: reasons.camera, weight: 2, side: 'start' },
  { id: 'battery', label: reasons.battery, weight: 3, side: 'end' },
  { id: 'price', label: reasons.price, weight: 1, side: 'start' },
]

export const evenReasons: ScaleWeight[] = [
  { id: 'flour', label: reasons.flour, weight: 500, side: 'start' },
  { id: 'butter', label: reasons.butter, weight: 250, side: 'end' },
  { id: 'sugar', label: reasons.sugar, weight: 250, side: 'end' },
]

export const longReasons: ScaleWeight[] = [
  { id: 'long', label: reasons.long, weight: 1_250_000, side: 'start' },
  { id: 'word', label: reasons.word, weight: 1, side: 'end' },
]

import { BackgroundPattern } from 'base-native/background-pattern'

import copy from '@/copy/background-pattern.json'

import { createPlayground } from '../playground-section/playground'

export const backgroundPatternPlayground = createPlayground({
  control: BackgroundPattern,
  apiRows: copy.api,
  importsByPath: { 'base-native/background-pattern': { BackgroundPattern } },
  start: <BackgroundPattern width={320} height={160} />,
  kinds: {
    width: { type: 'number', least: 120, most: 480, step: 40 },
    height: { type: 'number', least: 80, most: 280, step: 40 },
  },
})

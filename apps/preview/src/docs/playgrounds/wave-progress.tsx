import { WaveProgress } from 'base-native/wave-progress'

import copy from '@/copy/wave-progress.json'

import { createPlayground } from '../playground-section/playground'

export const waveProgressPlayground = createPlayground({
  control: WaveProgress,
  apiRows: copy.api,
  importsByPath: { 'base-native/wave-progress': { WaveProgress } },
  start: <WaveProgress label={copy.showcaseFile} value={62} />,
  kinds: { value: { type: 'number', least: 0, most: 100, step: 5 } },
  isWide: true,
})

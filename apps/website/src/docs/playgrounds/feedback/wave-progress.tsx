import { WaveProgress } from 'touchmade/wave-progress'

import copy from '@/copy/wave-progress.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const waveProgressPlayground = createPlayground({
  control: WaveProgress,
  apiRows: copy.api,
  importsByPath: { 'touchmade/wave-progress': { WaveProgress } },
  start: <WaveProgress label={copy.showcaseFile} value={62} />,
  kinds: { value: { type: 'number', least: 0, most: 100, step: 5 } },
  isWide: true,
})

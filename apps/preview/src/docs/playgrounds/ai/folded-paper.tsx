import { FoldedPaper } from 'touchmade/folded-paper'

import copy from '@/copy/folded-paper.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const foldedPaperPlayground = createPlayground({
  control: FoldedPaper,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/folded-paper': { FoldedPaper },
  },
  start: (
    <FoldedPaper
      level={0.6}
      size="lg"
      state="thinking"
      onStateChange={changesSetting('state')}
    />
  ),
  kinds: {
    level: { type: 'number', least: 0, most: 1, step: 0.05 },
  },
  dataTypes: { state: 'VoiceOrbState' },
  leavesOut: ['defaultState'],
})

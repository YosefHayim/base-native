import { Teleprompter } from 'touchmade/teleprompter'

import copy from '@/copy/teleprompter.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const prompterSize = { width: 320, maxWidth: '100%' } as const

export const teleprompterPlayground = createPlayground({
  control: Teleprompter,
  apiRows: copy.api,
  importsByPath: { 'touchmade/teleprompter': { Teleprompter } },
  start: (
    <Teleprompter
      onPlayingChange={changesSetting('playing')}
      onWordsPerMinuteChange={changesSetting('wordsPerMinute')}
      playing={false}
      style={prompterSize}
      text={copy.shortSpeech}
      wordsPerMinute={130}
    />
  ),
  kinds: {
    wordsPerMinute: { type: 'number', least: 60, most: 240, step: 5 },
    min: { type: 'number', least: 20, most: 100, step: 10 },
    max: { type: 'number', least: 150, most: 400, step: 10 },
    step: { type: 'number', least: 1, most: 20, step: 1 },
  },
  leavesOut: ['defaultWordsPerMinute', 'defaultPlaying'],
})

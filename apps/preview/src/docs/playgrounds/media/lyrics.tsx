import { Lyrics } from 'touchmade/lyrics'

import copy from '@/copy/lyrics.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const wordsSize = { width: 300, height: 280 }

export const lyricsPlayground = createPlayground({
  control: Lyrics,
  apiRows: copy.api,
  importsByPath: { 'touchmade/lyrics': { Lyrics } },
  start: (
    <Lyrics
      lines={copy.playgroundLines}
      onSeek={changesSetting('position')}
      position={7}
      speed={1}
      style={wordsSize}
    />
  ),
  kinds: {
    position: { type: 'number', least: 0, most: 20, step: 0.5 },
    speed: { type: 'number', least: 0.5, most: 2, step: 0.25 },
  },
})

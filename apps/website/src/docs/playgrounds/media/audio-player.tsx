import { AudioPlayer } from 'touchmade/audio-player'

import copy from '@/copy/audio-player.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const playerWidth = { width: 300 }

export const audioPlayerPlayground = createPlayground({
  control: AudioPlayer,
  apiRows: copy.api,
  importsByPath: { 'touchmade/audio-player': { AudioPlayer } },
  start: (
    <AudioPlayer
      chapters={copy.playgroundChapters}
      levels={copy.playgroundLevels}
      onSpeedChange={changesSetting('speed')}
      seconds={640}
      skipSeconds={15}
      speed={1}
      style={playerWidth}
    />
  ),
  kinds: {
    seconds: { type: 'number', least: 60, most: 3600, step: 20 },
    skipSeconds: { type: 'number', least: 0, most: 60, step: 5 },
    speed: { type: 'number', least: 1, most: 2, step: 0.25 },
  },
  leavesOut: ['position', 'playing', 'speeds'],
})

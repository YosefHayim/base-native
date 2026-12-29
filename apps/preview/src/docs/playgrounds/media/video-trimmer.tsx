import { VideoTrimmer } from 'touchmade/video-trimmer'

import copy from '@/copy/video-trimmer.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const trimmerWidth = { width: 300, maxWidth: '100%' } as const

export const videoTrimmerPlayground = createPlayground({
  control: VideoTrimmer,
  apiRows: copy.api,
  importsByPath: { 'touchmade/video-trimmer': { VideoTrimmer } },
  start: (
    <VideoTrimmer
      duration={60}
      frameRate={30}
      label={copy.sampleLabel}
      loop={true}
      maxLength={30}
      minLength={2}
      style={trimmerWidth}
      value={{ start: 12, end: 31 }}
      onValueChange={changesSetting('value')}
    />
  ),
  kinds: {
    duration: { type: 'number', least: 10, most: 180, step: 10 },
    frameRate: { type: 'number', least: 10, most: 60, step: 10 },
    minLength: { type: 'number', least: 1, most: 10, step: 1 },
    maxLength: { type: 'number', least: 10, most: 60, step: 5 },
  },
  dataTypes: { value: 'TrimRange' },
  leavesOut: ['value', 'defaultValue', 'frames', 'position', 'playing'],
})

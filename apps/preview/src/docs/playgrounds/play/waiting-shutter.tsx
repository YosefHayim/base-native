import { ItemTitle } from 'touchmade/item'
import { MovingBackground } from 'touchmade/moving-background'
import { WaitingShutter } from 'touchmade/waiting-shutter'

import copy from '@/copy/waiting-shutter.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const shutterWidth = { width: 300, maxWidth: '100%' } as const
const feedSize = { width: '100%', height: 340 } as const

export const waitingShutterPlayground = createPlayground({
  control: WaitingShutter,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/waiting-shutter': { WaitingShutter },
    'touchmade/moving-background': { MovingBackground },
    'touchmade/item': { ItemTitle },
  },
  start: (
    <WaitingShutter
      name={copy.showcase.name}
      onStatusChange={changesSetting('status')}
      seconds={10}
      status="waiting"
      style={shutterWidth}
    >
      <MovingBackground color="#b4532a" style={feedSize} variant="glow">
        <ItemTitle>{copy.showcase.posts[0]?.title}</ItemTitle>
      </MovingBackground>
    </WaitingShutter>
  ),
  dataTypes: { status: 'WaitingShutterStatus' },
  leavesOut: ['children', 'defaultStatus', 'words'],
  kinds: {
    seconds: { type: 'number', least: 1, most: 60, step: 1 },
  },
})

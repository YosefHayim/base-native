import { Entrance } from 'touchmade/entrance'
import { type ThinkingStep, ThinkingTrail } from 'touchmade/thinking-trail'

import copy from '@/copy/thinking-trail.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const steps: readonly ThinkingStep[] = [
  {
    id: 'search',
    kind: 'search',
    title: copy.showcaseSearched,
    description: copy.showcaseSearchNote,
    timeLabel: copy.showcaseSearchTime,
    state: 'done',
  },
  {
    id: 'notices',
    kind: 'read',
    title: copy.showcaseRead,
    description: copy.showcaseReadNote,
    timeLabel: copy.showcaseReadTime,
    state: 'done',
  },
  {
    id: 'compare',
    kind: 'think',
    title: copy.showcaseCompared,
    timeLabel: copy.showcaseCompareTime,
    state: 'done',
  },
]

const trailWidth = { width: 280, maxWidth: '100%' } as const

export const thinkingTrailPlayground = createPlayground({
  control: ThinkingTrail,
  apiRows: copy.api,
  otherKitParts: [Entrance],
  importsByPath: {
    'touchmade/thinking-trail': { ThinkingTrail },
  },
  start: (
    <ThinkingTrail
      doneLabel={copy.playgroundDone}
      open
      steps={steps}
      style={trailWidth}
      onOpenChange={changesSetting('open')}
    />
  ),
  leavesOut: ['defaultOpen'],
  dataTypes: { steps: 'ThinkingStep[]' },
})

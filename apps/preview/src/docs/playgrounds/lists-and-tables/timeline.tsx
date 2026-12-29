import { Timeline, type TimelineMoment } from 'touchmade/timeline'

import copy from '@/copy/timeline.json'

import { createPlayground } from '@/docs/playground-section/playground'

const moments: readonly TimelineMoment[] = [
  {
    id: 'placed',
    title: copy.placedTitle,
    detail: copy.placedDetail,
    whenLabel: copy.placedWhen,
    status: 'done',
  },
  {
    id: 'shipped',
    title: copy.shippedTitle,
    detail: copy.shippedDetail,
    whenLabel: copy.shippedWhen,
    status: 'current',
  },
  {
    id: 'arrived',
    title: copy.arrivedTitle,
    detail: copy.arrivedDetail,
    whenLabel: copy.arrivedWhen,
    status: 'upcoming',
  },
]

const stageWidth = { width: 280, maxWidth: '100%' } as const

export const timelinePlayground = createPlayground({
  control: Timeline,
  apiRows: copy.api,
  importsByPath: { 'touchmade/timeline': { Timeline } },
  start: <Timeline moments={moments} style={stageWidth} />,
  dataTypes: { moments: 'TimelineMoment[]' },
})

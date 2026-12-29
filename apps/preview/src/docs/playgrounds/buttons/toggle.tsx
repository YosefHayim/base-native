import { Toggle } from 'touchmade/toggle'

import copy from '@/copy/toggle.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const togglePlayground = createPlayground({
  control: Toggle,
  apiRows: copy.api,
  importsByPath: { 'touchmade/toggle': { Toggle } },
  start: (
    <Toggle defaultPressed={true} variant="outline">
      {copy.controlledLabel}
    </Toggle>
  ),
  leavesOut: ['pressed'],
  kinds: { children: { type: 'words' } },
})

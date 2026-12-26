import { Toggle } from 'base-native/toggle'

import copy from '@/copy/toggle.json'

import { createPlayground } from '../playground-section/playground'

export const togglePlayground = createPlayground({
  control: Toggle,
  apiRows: copy.api,
  importsByPath: { 'base-native/toggle': { Toggle } },
  start: (
    <Toggle defaultPressed={true} variant="outline">
      {copy.controlledLabel}
    </Toggle>
  ),
  leavesOut: ['pressed'],
  kinds: { children: { type: 'words' } },
})

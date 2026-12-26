import { ThinkingTrail } from 'base-native/thinking-trail'

import copy from '@/copy/thinking-trail.json'

import { createPlayground } from '../playground-section/playground'

export const thinkingTrailPlayground = createPlayground({
  control: ThinkingTrail,
  apiRows: copy.api,
  importsByPath: {
    'base-native/thinking-trail': { ThinkingTrail },
  },
  start: <ThinkingTrail />,
})

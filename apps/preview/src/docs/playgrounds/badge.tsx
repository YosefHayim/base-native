import { Badge } from 'base-native/badge'

import copy from '@/copy/badge.json'

import { createPlayground } from '../playground-section/playground'

export const badgePlayground = createPlayground({
  control: Badge,
  apiRows: copy.api,
  importsByPath: { 'base-native/badge': { Badge } },
  start: <Badge>{copy.showcaseReady}</Badge>,
  kinds: { children: { type: 'words' } },
})

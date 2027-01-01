import { Badge } from 'touchmade/badge'

import copy from '@/copy/badge.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const badgePlayground = createPlayground({
  control: Badge,
  apiRows: copy.api,
  importsByPath: { 'touchmade/badge': { Badge } },
  start: <Badge>{copy.showcaseReady}</Badge>,
  kinds: { children: { type: 'words' } },
})

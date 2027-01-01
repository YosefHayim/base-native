import { Badge } from 'touchmade/badge'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const badgePlayground = createPlayground({
  control: Badge,
  apiRows: copy.api,
  importsByPath: { 'touchmade/badge': { Badge } },
  start: <Badge>{copy.showcaseReady}</Badge>,
  kinds: { children: { type: 'words' } },
})

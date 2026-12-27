import { BadgeGroup } from 'touchmade/badge-group'

import copy from '@/copy/badge-group.json'

import { createPlayground } from '../playground-section/playground'

export const badgeGroupPlayground = createPlayground({
  control: BadgeGroup,
  apiRows: copy.api,
  importsByPath: { 'touchmade/badge-group': { BadgeGroup } },
  start: <BadgeGroup badge={copy.badge} label={copy.label} />,
})

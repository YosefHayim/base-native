import { BadgeGroup } from 'base-native/badge-group'

import copy from '@/copy/badge-group.json'

import { createPlayground } from '../playground-section/playground'

export const badgeGroupPlayground = createPlayground({
  control: BadgeGroup,
  apiRows: copy.api,
  importsByPath: { 'base-native/badge-group': { BadgeGroup } },
  start: <BadgeGroup badge={copy.badge} label={copy.label} />,
})

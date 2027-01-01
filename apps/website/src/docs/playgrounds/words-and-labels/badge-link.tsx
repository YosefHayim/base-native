import { BadgeLink } from 'touchmade/badge-link'

import copy from '@/copy/badge-link.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const badgeLinkPlayground = createPlayground({
  control: BadgeLink,
  apiRows: copy.api,
  importsByPath: { 'touchmade/badge-link': { BadgeLink } },
  start: <BadgeLink badge={copy.badge} label={copy.label} />,
})

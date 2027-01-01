import { BadgeLink } from 'touchmade/badge-link'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

export const badgeLinkPlayground = createPlayground({
  control: BadgeLink,
  apiRows: copy.api,
  importsByPath: { 'touchmade/badge-link': { BadgeLink } },
  start: <BadgeLink badge={copy.badge} label={copy.label} />,
})

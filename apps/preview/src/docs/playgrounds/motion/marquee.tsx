import { Badge } from 'touchmade/badge'
import { Marquee } from 'touchmade/marquee'

import copy from '@/copy/marquee.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const marqueePlayground = createPlayground({
  control: Marquee,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/badge': { Badge },
    'touchmade/marquee': { Marquee },
  },
  start: (
    <Marquee gap={24} label={copy.noticesLabel} speed={40}>
      <Badge variant="secondary">{copy.notices[0]}</Badge>
      <Badge variant="secondary">{copy.notices[1]}</Badge>
      <Badge variant="secondary">{copy.notices[2]}</Badge>
    </Marquee>
  ),
  kinds: {
    speed: { type: 'number', least: 20, most: 120, step: 10 },
    gap: { type: 'number', least: 8, most: 64, step: 8 },
  },
  leavesOut: ['edgeColor'],
  isWide: true,
})

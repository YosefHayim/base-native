import { Badge } from 'touchmade/badge'

import copy from '@/copy/badge.json'

export function BadgeSample() {
  return <Badge entrance="none">{copy.defaultLabel}</Badge>
}

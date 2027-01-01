import { Badge } from 'touchmade/badge'

import copy from './words.json'

export function BadgeCardPicture() {
  return <Badge entrance="none">{copy.defaultLabel}</Badge>
}

import { ShowMore } from 'base-native/show-more'

import copy from '@/copy/show-more.json'

export function ShowMoreSample() {
  return (
    <ShowMore entrance="none" lines={3}>
      {copy.linesWords}
    </ShowMore>
  )
}

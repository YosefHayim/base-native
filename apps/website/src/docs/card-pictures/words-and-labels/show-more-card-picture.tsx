import { ShowMore } from 'touchmade/show-more'

import copy from '@/copy/show-more.json'

export function ShowMoreCardPicture() {
  return (
    <ShowMore entrance="none" lines={3}>
      {copy.linesWords}
    </ShowMore>
  )
}

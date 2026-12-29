import { GroupedBars } from 'touchmade/grouped-bars'

import copy from '@/copy/grouped-bars.json'
import { listFerrySeries } from '@/pages/grouped-bars-weeks'

import { FittedCardPicture } from './card-picture-frame'

const cardPictureWidth = 292
const cardPictureHeight = 254
const spring = { first: 14, last: 21 }
const series = listFerrySeries(copy.island)

export function GroupedBarsCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={cardPictureHeight}
      cardPictureWidth={cardPictureWidth}
    >
      <GroupedBars
        defaultSpan={spring}
        entrance="none"
        label={copy.showcaseLabel}
        series={series}
      />
    </FittedCardPicture>
  )
}

import { GroupedBars } from 'touchmade/grouped-bars'

import copy from '@/copy/grouped-bars.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { listFerrySeries } from '@/examples/charts/grouped-bars-weeks'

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

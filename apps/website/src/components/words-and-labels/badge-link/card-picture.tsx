import { BadgeLink } from 'touchmade/badge-link'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import copy from './words.json'

export function BadgeLinkCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={badgeLinkCardPictureHeight}
      cardPictureWidth={badgeLinkCardPictureWidth}
    >
      <BadgeLink badge={copy.badge} entrance="none" label={copy.label} />
    </FittedCardPicture>
  )
}

// The badge, the release label, the chevron, and the row padding.
const badgeLinkCardPictureWidth = 270
const badgeLinkCardPictureHeight = 48

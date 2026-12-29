import { BadgeLink } from 'touchmade/badge-link'

import copy from '@/copy/badge-link.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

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

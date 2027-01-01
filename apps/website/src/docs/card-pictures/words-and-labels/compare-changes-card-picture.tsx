import { CompareChanges } from 'touchmade/compare-changes'

import copy from '@/copy/compare-changes.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

const [firstBefore, rentBefore] = copy.agreementBefore.split('\n')
const [firstAfter, rentAfter] = copy.agreementAfter.split('\n')

export function CompareChangesCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={186} cardPictureWidth={300}>
      <CompareChanges
        after={`${firstAfter}\n${rentAfter}`}
        before={`${firstBefore}\n${rentBefore}`}
        entrance="none"
        label={copy.showcaseLabel}
        layout="column"
      />
    </FittedCardPicture>
  )
}

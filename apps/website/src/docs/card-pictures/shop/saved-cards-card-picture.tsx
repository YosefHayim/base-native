import { SavedCards } from 'touchmade/saved-cards'

import copy from '@/copy/saved-cards.json'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import {
  dailyCard,
  freshCard,
  walletDay,
  workCard,
} from '@/examples/shop/saved-cards-wallet'

export function SavedCardsCardPicture() {
  return (
    <FittedCardPicture cardPictureHeight={248} cardPictureWidth={300}>
      <SavedCards
        cards={[dailyCard, workCard, freshCard]}
        defaultValue={workCard.id}
        entrance="none"
        label={copy.sampleLabel}
        today={walletDay}
      />
    </FittedCardPicture>
  )
}

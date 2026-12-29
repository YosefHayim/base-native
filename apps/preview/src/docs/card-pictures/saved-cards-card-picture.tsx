import { SavedCards } from 'touchmade/saved-cards'

import copy from '@/copy/saved-cards.json'
import {
  dailyCard,
  freshCard,
  walletDay,
  workCard,
} from '@/pages/saved-cards-wallet'

import { FittedCardPicture } from './card-picture-frame'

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

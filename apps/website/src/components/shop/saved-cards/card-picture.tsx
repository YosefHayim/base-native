import { SavedCards } from 'touchmade/saved-cards'
import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'
import { dailyCard, freshCard, walletDay, workCard } from './wallet'
import copy from './words.json'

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

import { SavedCards } from 'base-native/saved-cards'

import copy from '@/copy/saved-cards.json'
import {
  dailyCard,
  freshCard,
  walletDay,
  workCard,
} from '@/pages/saved-cards-wallet'

import { FittedSample } from './sample-frame'

export function SavedCardsSample() {
  return (
    <FittedSample sampleHeight={248} sampleWidth={300}>
      <SavedCards
        cards={[dailyCard, workCard, freshCard]}
        defaultValue={workCard.id}
        entrance="none"
        label={copy.sampleLabel}
        today={walletDay}
      />
    </FittedSample>
  )
}

import { GiftCard } from 'touchmade/gift-card'

import copy from '@/copy/gift-card.json'

import { FittedSample } from './sample-frame'

export function GiftCardSample() {
  return (
    <FittedSample sampleHeight={194} sampleWidth={300}>
      <GiftCard
        amount={5000}
        currency="USD"
        defaultOpen={false}
        entrance="none"
        from={copy.from}
        locale={copy.locale}
        to={copy.to}
      />
    </FittedSample>
  )
}

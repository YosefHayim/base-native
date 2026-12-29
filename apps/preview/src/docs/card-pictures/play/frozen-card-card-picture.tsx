import { CreditCard } from 'touchmade/credit-card'
import { FrozenCard } from 'touchmade/frozen-card'

import copy from '@/copy/frozen-card.json'

export function FrozenCardCardPicture() {
  return (
    <FrozenCard defaultFrozen label={copy.sample.label}>
      <CreditCard
        company={copy.sample.company}
        entrance="none"
        expiry={copy.showcase.expiry}
        holder={copy.showcase.holder}
        lastDigits="7310"
        width={200}
      />
    </FrozenCard>
  )
}

import { CreditCard } from 'base-native/credit-card'

import copy from '@/copy/credit-card.json'

export function CreditCardPreview() {
  return (
    <CreditCard
      company={copy.company}
      expiry={copy.expiry}
      holder={copy.holder}
      lastDigits={copy.lastDigits}
    />
  )
}

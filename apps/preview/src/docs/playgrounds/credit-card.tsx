import { CreditCard } from 'base-native/credit-card'

import copy from '@/copy/credit-card.json'

import { createPlayground } from '../playground-section/playground'

export const creditCardPlayground = createPlayground({
  control: CreditCard,
  apiRows: copy.api,
  importsByPath: { 'base-native/credit-card': { CreditCard } },
  start: (
    <CreditCard
      company={copy.company}
      expiry={copy.expiry}
      holder={copy.holder}
      lastDigits={copy.lastDigits}
      width={280}
    />
  ),
  kinds: { width: { type: 'number', least: 240, most: 360, step: 20 } },
})

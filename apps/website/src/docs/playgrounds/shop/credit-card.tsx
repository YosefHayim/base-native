import { CreditCard } from 'touchmade/credit-card'
import { Switch } from 'touchmade/switch'

import copy from '@/copy/credit-card.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const creditCardPlayground = createPlayground({
  control: CreditCard,
  apiRows: copy.api,
  otherKitParts: [Switch],
  importsByPath: { 'touchmade/credit-card': { CreditCard } },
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

import { CreditCard } from 'base-native/credit-card'

import copy from '@/copy/credit-card.json'

import { FittedSample } from './sample-frame'

export function CreditCardSample() {
  return (
    <FittedSample
      sampleHeight={creditCardSampleHeight}
      sampleWidth={creditCardSampleWidth}
    >
      <CreditCard
        company={copy.company}
        entrance="none"
        expiry={copy.expiry}
        holder={copy.holder}
        lastDigits={copy.lastDigits}
      />
    </FittedSample>
  )
}

// The card face draws 280 wide, and 190 tall on a 316 grid.
const creditCardSampleWidth = 280
const creditCardHeightRatio = 190 / 316
const creditCardSampleHeight = creditCardSampleWidth * creditCardHeightRatio

import { CreditCard } from 'touchmade/credit-card'

import copy from '@/copy/credit-card.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function CreditCardCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={creditCardCardPictureHeight}
      cardPictureWidth={creditCardCardPictureWidth}
    >
      <CreditCard
        company={copy.company}
        entrance="none"
        expiry={copy.expiry}
        holder={copy.holder}
        lastDigits={copy.lastDigits}
      />
    </FittedCardPicture>
  )
}

// The card face draws 280 wide, and 190 tall on a 316 grid.
const creditCardCardPictureWidth = 280
const creditCardHeightRatio = 190 / 316
const creditCardCardPictureHeight =
  creditCardCardPictureWidth * creditCardHeightRatio

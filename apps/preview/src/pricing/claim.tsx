import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import words from '@/copy/pricing.json'
import { glideToSection } from '@/docs/component-page/section-glide'
import { BuyButton } from '@/sale/buy-button'
import { isOnSale } from '@/sale/checkout-link'

import { PRICE_ID } from './buy'
import { writeOffer } from './offer-words'

export function Claim() {
  function handleAsk() {
    glideToSection(PRICE_ID, function focusOnEmail() {
      const emailField = document.querySelector<HTMLElement>(
        `#${PRICE_ID} input`,
      )

      emailField?.focus({ preventScroll: true })
    })
  }

  return (
    <header id="pricing-claim">
      <div>
        <h1>{writeOffer(words.claim)}</h1>
        <p>{writeOffer(words.claimLine)}</p>
      </div>
      {isOnSale && <BuyButton />}
      {isOnSale == false && (
        <button type="button" onClick={handleAsk}>
          <Icon color={design.background} height={18} name="mail" width={18} />
          {words.tellMe}
        </button>
      )}
    </header>
  )
}

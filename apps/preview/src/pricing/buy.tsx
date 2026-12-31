import words from '@/copy/pricing.json'
import { writeWithKitCounts } from '@/docs/catalogue/kit-counts'
import { legalFacts } from '@/legal/facts'
import { beforeBuyingLinks } from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'
import { BuyButton } from '@/sale/buy-button'
import { isOnSale } from '@/sale/checkout-link'
import { FailedNote } from '@/sale/failed-note'

import { writeOffer } from './offer-words'
import { WaitingListForm } from './waiting-list/form'

const copy = words.buy

export const PRICE_ID = 'pricing-price'

export function Buy() {
  return (
    <section aria-labelledby="pricing-buy-title" id="pricing-buy">
      <div id="pricing-holds">
        <h2 id="pricing-buy-title">{writeOffer(copy.title)}</h2>
        <dl>
          {copy.holds.map(function showHolding({ what, how }) {
            return (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{writeOffer(how)}</dd>
              </div>
            )
          })}
        </dl>
        <p>{copy.promise}</p>
        <p>{writeWithKitCounts(copy.free)}</p>
      </div>

      <div id={PRICE_ID}>
        <div id="pricing-amount">
          <span>{legalFacts.launchPrice}</span>
          <b>{copy.once}</b>
        </div>
        <p id="pricing-who">{copy.who}</p>
        <p id="pricing-later">{copy.later}</p>
        <FailedNote />
        {isOnSale && <BuyButton />}
        {isOnSale == false && <WaitingListForm />}
        <p>{writeOffer(copy.refund)}</p>
        <p>{copy.currency}</p>
        <nav aria-label={copy.legalPages} id="pricing-legal">
          <LegalLinks links={beforeBuyingLinks} />
        </nav>
      </div>
    </section>
  )
}

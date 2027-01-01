import words from '@/copy/pricing.json'
import { legalFacts, writeFacts } from '@/legal/facts'
import { beforeBuyingLinks } from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'
import { BuyButton } from '@/sale/buy-button'
import { isOnSale } from '@/sale/checkout-link'
import { FailedNote } from '@/sale/failed-note'

import { WaitingListForm } from './waiting-list/form'

const copy = words.buy

export const PRICE_ID = 'pricing-price'

export function Buy() {
  return (
    <section aria-labelledby="pricing-buy-title" id="pricing-buy">
      <div id={PRICE_ID}>
        <div>
          <h2 id="pricing-buy-title">
            <strong>{legalFacts.launchPrice}</strong>
            <span>{copy.once}</span>
          </h2>
          <ul>
            {copy.holds.map(function showHolding(holding) {
              return <li key={holding}>{writeFacts(holding)}</li>
            })}
          </ul>
        </div>

        <div id="pricing-ask">
          <FailedNote />
          {isOnSale && <BuyButton />}
          {isOnSale == false && <WaitingListForm />}
          <p>{copy.conditions}</p>
          <p>{copy.currency}</p>
          <nav aria-label={copy.legalPages}>
            <LegalLinks links={beforeBuyingLinks} />
          </nav>
        </div>
      </div>
    </section>
  )
}

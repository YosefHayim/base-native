import { design } from 'touchmade/design'
import { Icon, type IconName } from 'touchmade/icon'

import words from '@/copy/pricing.json'
import { legalFacts, writeFacts } from '@/legal/facts'
import { beforeBuyingLinks } from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'
import { BuyButton } from '@/sale/buy-button'
import { isOnSale } from '@/sale/checkout-link'
import { FailedNote } from '@/sale/failed-note'

import { PRICE_ID } from './name-bar'
import { WaitingListForm } from './waiting-list/form'

const copy = words.buy

export function Buy() {
  return (
    <section id="pricing-buy">
      <h2 dir="auto">{writeFacts(copy.title)}</h2>

      <ol id="pricing-times">
        {copy.times.map(function showTime({ when, title, line }) {
          return (
            <li key={when}>
              <small dir="auto">{when}</small>
              <h3 dir="auto">{writeFacts(title)}</h3>
              <p dir="auto">{line}</p>
            </li>
          )
        })}
      </ol>

      <ul id="pricing-lines">
        {copy.facts.map(function showFact({ icon, line }) {
          return (
            <li key={line}>
              <Icon
                color={design.primaryInk}
                height={24}
                name={icon as IconName}
                width={24}
              />
              <h3 dir="auto">{writeFacts(line)}</h3>
            </li>
          )
        })}
      </ul>

      <div id={PRICE_ID}>
        <div id="pricing-amount">
          <span>{legalFacts.launchPrice}</span>
          <div>
            <b>{copy.once}</b>
            <small>{writeFacts(copy.later)}</small>
          </div>
        </div>
        <p id="pricing-currency">{copy.currency}</p>
        <FailedNote />
        {isOnSale && <BuyButton />}
        {isOnSale == false && <WaitingListForm />}
        <nav aria-label={copy.legalPages} id="pricing-legal">
          <LegalLinks links={beforeBuyingLinks} />
        </nav>
      </div>
    </section>
  )
}

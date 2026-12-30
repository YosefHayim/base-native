import { design } from 'touchmade/design'
import { Icon, type IconName } from 'touchmade/icon'

import words from '@/copy/pricing.json'
import { legalFacts, writeFacts } from '@/legal/facts'
import { beforeBuyingLinks } from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'

import { screenCount } from './booking-app/screens'
import { PRICE_ID } from './name-bar'
import { WaitingListForm } from './waiting-list/form'

const copy = words.buy

export function Buy() {
  return (
    <section id="pricing-buy">
      <h2 dir="auto">{writeFacts(copy.title)}</h2>

      <ul id="pricing-lines">
        {copy.lines.map(function showLine({ icon, title, line }) {
          return (
            <li key={title}>
              <Icon
                color={design.primaryInk}
                height={24}
                name={icon as IconName}
                width={24}
              />
              <h3 dir="auto">
                {writeFacts(title).replace('{count}', String(screenCount))}
              </h3>
              <p dir="auto">{line}</p>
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
        <WaitingListForm />
        <nav aria-label={copy.legalPages} id="pricing-legal">
          <LegalLinks links={beforeBuyingLinks} />
        </nav>
      </div>
    </section>
  )
}

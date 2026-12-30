import { BrandWord } from 'touchmade/brand-mark'

import copy from '@/copy/thank-you.json'
import { writeFacts } from '@/legal/facts'
import { beforeBuyingLinks } from '@/legal/link-addresses'
import { LegalLinks } from '@/legal/links'
import { AccessCard } from '@/sale/access-card'
import { isOnSale } from '@/sale/checkout-link'
import { thankYouRules } from '@/sale/thank-you-rules'

// Anybody can open this address, so nothing here says that a payment worked.
export function ThankYouScreen() {
  let shortAnswer = copy.notOnSale

  if (isOnSale) {
    shortAnswer = copy.description
  }

  const help = writeFacts(copy.help.line)

  return (
    <main id="thank-you">
      <style>{thankYouRules}</style>

      <div className="thank-stage">
        <header>
          <a aria-label="Touchmade" href="/">
            <BrandWord label="Touchmade" />
          </a>
          <a href="/">{copy.back}</a>
        </header>

        <h1>{copy.title}</h1>
        <AccessCard />
        <p className="thank-words">{shortAnswer}</p>
      </div>

      <div className="thank-below">
        <ol className="thank-steps">
          {copy.steps.map(function showStep({ name, text, command }) {
            return (
              <li key={name}>
                <h2>{name}</h2>
                <p>{text}</p>
                {command != null && <code>{command}</code>}
              </li>
            )
          })}
        </ol>

        <h2>{copy.help.title}</h2>
        <p>{help}</p>
        <p className="thank-note">{copy.nothingCharged}</p>

        <footer id="docs-footer">
          <nav aria-label={copy.legal}>
            <LegalLinks links={beforeBuyingLinks} />
          </nav>
        </footer>
      </div>
    </main>
  )
}

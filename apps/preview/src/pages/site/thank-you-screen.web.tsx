import copy from '@/copy/thank-you.json'
import { writeFacts } from '@/legal/facts'
import { isOnSale } from '@/sale/checkout-link'
import { LifetimeKey } from '@/sale/lifetime-key'
import { thankYouRules } from '@/sale/thank-you-rules'

const PORTAL = 'https://polar.sh/touchmade/portal'

// Anybody can open this address, so nothing here says that a payment worked.
export function ThankYouScreen() {
  let shortAnswer = copy.notOnSale

  if (isOnSale) {
    shortAnswer = copy.description
  }

  const help = writeFacts(copy.help.line)

  return (
    <div id="thank-you">
      <style>{thankYouRules}</style>
      <header>
        <h1>{copy.title}</h1>
        <p>{shortAnswer}</p>
      </header>

      <LifetimeKey />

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

      <footer>
        {isOnSale && <a href={PORTAL}>{copy.portal}</a>}
        <h2>{copy.help.title}</h2>
        <p>{help}</p>
        <p className="thank-note">{copy.nothingCharged}</p>
      </footer>
    </div>
  )
}

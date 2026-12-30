import { legalFacts } from '@/legal/facts'

import otherPrices from './other-prices.json'
import words from './words.json'

const { elsewhere } = words.access
const { checkedOn, products } = otherPrices

const OUR_DOLLARS = Number(legalFacts.launchPrice.slice(1))

// Other people's prices as lengths, ours last. Nothing shows while the list is
// empty.
export function OtherPrices() {
  if (products.length == 0) {
    return null
  }

  const highestDollars = Math.max(
    ...products.map(function readDollars({ dollars }) {
      return dollars
    }),
  )
  const ourLength = `${(OUR_DOLLARS / highestDollars) * 100}%`
  const checkedLine = elsewhere.line.replace('{date}', checkedOn)

  return (
    <div id="next-other-prices">
      <h3>{elsewhere.title}</h3>
      <p>{checkedLine}</p>

      <ul>
        {products.map(function showProduct({ name, dollars, link }) {
          const length = `${(dollars / highestDollars) * 100}%`
          const price = `$${dollars}`

          return (
            <li key={name}>
              <a href={link} rel="noreferrer" target="_blank">
                {name}
              </a>
              <span aria-hidden="true">
                <i style={{ width: length }} />
              </span>
              <b>{price}</b>
            </li>
          )
        })}

        <li data-ours="true">
          <a href="/pricing">{elsewhere.ours}</a>
          <span aria-hidden="true">
            <i style={{ width: ourLength }} />
          </span>
          <b>{legalFacts.launchPrice}</b>
        </li>
      </ul>
    </div>
  )
}

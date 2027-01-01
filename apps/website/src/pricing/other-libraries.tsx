import { PRICES_ID } from '@/compare/price-list'
import { PriceTable } from '@/compare/price-table'
import words from '@/compare/price-words.json'

const { title, more } = words.pricing

// Only the libraries that sell something. The free ones stand on Compare.
export function OtherLibraries() {
  return (
    <section id="pricing-others">
      <h2>{title}</h2>
      <PriceTable hasTemplates={false} />
      <a href={`/compare#${PRICES_ID}`}>{more}</a>
    </section>
  )
}

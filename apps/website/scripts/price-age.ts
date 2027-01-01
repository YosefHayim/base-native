// GitHub runs it every Monday: node scripts/price-age.ts
// It prints "old" when somebody should read the prices of other libraries again,
// and "fresh" until then.
import { readFileSync } from 'node:fs'

import type libraryPrices from '../src/compare/library-prices.json'
import { arePricesOld } from '../src/compare/price-age.ts'

const pricesFile = new URL(
  '../src/compare/library-prices.json',
  import.meta.url,
)
const prices: typeof libraryPrices = JSON.parse(
  readFileSync(pricesFile, 'utf8'),
)

if (arePricesOld(prices.checkedOn, new Date())) {
  console.log('old')
} else {
  console.log('fresh')
}

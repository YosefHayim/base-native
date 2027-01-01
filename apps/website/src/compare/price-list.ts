import { legalFacts } from '@/legal/facts'
import { isOnSale } from '@/sale/checkout-link'

import libraryPrices from './library-prices.json'
import words from './price-words.json'
import { readPriceList } from './prices'

// Apart from the other facts of the comparison, so that Pricing doesn't load
// all of them for its short table.
export const priceList = readPriceList({
  prices: libraryPrices,
  words,
  launchPrice: legalFacts.launchPrice,
  isOnSale,
})

export const PRICES_ID = 'library-prices'

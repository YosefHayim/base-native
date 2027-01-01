import { BuyBar } from 'touchmade/buy-bar'

import copy from '@/copy/buy-bar.json'

import { exampleApp } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'

const stageWidth = { width: 340 }

export const buyBarPlayground = createPlayground({
  control: BuyBar,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/buy-bar': { BuyBar },
  },
  start: (
    <BuyBar
      amountInCart={0}
      bottomInset={0}
      currency="USD"
      inStock={8}
      limitPerCustomer={3}
      locale={copy.locale}
      price={3800}
      priceBefore={4800}
      style={stageWidth}
      onBuy={exampleApp.saysYes}
      onTellMe={exampleApp.saysYes}
    />
  ),
  leavesOut: ['amount', 'defaultAmount'],
  kinds: {
    price: { type: 'number', least: 100, most: 99900, step: 100 },
    priceBefore: { type: 'number', least: 100, most: 99900, step: 100 },
    inStock: { type: 'number', least: 0, most: 12, step: 1 },
    limitPerCustomer: { type: 'number', least: 1, most: 10, step: 1 },
    amountInCart: { type: 'number', least: 0, most: 10, step: 1 },
    bottomInset: { type: 'number', least: 0, most: 40, step: 2 },
    currency: { type: 'choice', choices: ['USD', 'EUR', 'JPY', 'INR'] },
    locale: { type: 'choice', choices: ['en-US', 'de-DE', 'fr-FR', 'en-IN'] },
    onTellMe: { type: 'handler', handler: exampleApp.saysYes },
  },
})

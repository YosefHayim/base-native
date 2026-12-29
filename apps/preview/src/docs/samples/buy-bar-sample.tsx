import { BuyBar } from 'touchmade/buy-bar'

import copy from '@/copy/buy-bar.json'

import { exampleApp } from '../example-app'
import { FittedSample } from './sample-frame'

export function BuyBarSample() {
  return (
    <FittedSample sampleHeight={132} sampleWidth={320}>
      <BuyBar
        currency="USD"
        defaultAmount={2}
        entrance="none"
        locale={copy.locale}
        price={3800}
        priceBefore={4800}
        onBuy={exampleApp.saysYes}
      />
    </FittedSample>
  )
}

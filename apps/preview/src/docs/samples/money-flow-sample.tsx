import { MoneyFlow } from 'touchmade/money-flow'

import copy from '@/copy/money-flow.json'

import { FittedSample } from './sample-frame'

export function MoneyFlowSample() {
  return (
    <FittedSample sampleHeight={340} sampleWidth={300}>
      <MoneyFlow
        entrance="none"
        label={copy.sampleLabel}
        sources={copy.sampleSources}
        uses={copy.sampleUses}
      />
    </FittedSample>
  )
}

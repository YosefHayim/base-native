import { MoneyFlow } from 'touchmade/money-flow'

import copy from '@/copy/money-flow.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const moneyFlowPlayground = createPlayground({
  control: MoneyFlow,
  apiRows: copy.api,
  importsByPath: { 'touchmade/money-flow': { MoneyFlow } },
  start: (
    <MoneyFlow
      label={copy.sampleLabel}
      sources={copy.sampleSources}
      uses={copy.sampleUses}
    />
  ),
})

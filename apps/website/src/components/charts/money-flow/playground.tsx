import { MoneyFlow } from 'touchmade/money-flow'
import { createPlayground } from '@/docs/playground-section/playground'
import copy from './words.json'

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

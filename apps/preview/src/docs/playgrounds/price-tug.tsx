import { PriceTug } from 'base-native/price-tug'

import copy from '@/copy/price-tug.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const ropeWidth = { width: 300, maxWidth: '100%' } as const

export const priceTugPlayground = createPlayground({
  control: PriceTug,
  apiRows: copy.api,
  importsByPath: {
    'base-native/price-tug': { PriceTug },
  },
  start: (
    <PriceTug
      currency="€"
      label={copy.offerLabel}
      likelyFrom={375}
      likelyTo={395}
      step={5}
      style={ropeWidth}
      theirPrice={420}
      value={385}
      yourPrice={340}
      onValueChange={changesSetting('value')}
    />
  ),
  kinds: {
    yourPrice: { type: 'number', least: 300, most: 380, step: 5 },
    theirPrice: { type: 'number', least: 400, most: 500, step: 5 },
    value: { type: 'number', least: 300, most: 500, step: 5 },
    step: { type: 'number', least: 1, most: 20, step: 1 },
    likelyFrom: { type: 'number', least: 340, most: 390, step: 5 },
    likelyTo: { type: 'number', least: 390, most: 440, step: 5 },
  },
  leavesOut: ['defaultValue'],
})

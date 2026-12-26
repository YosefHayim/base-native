import { Button } from 'base-native/button'
import { NumberTicker } from 'base-native/number-ticker'

import copy from '@/copy/number-ticker.json'

import {
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

const showNext = changesSettingTo('value', 49500, 'handleNextPress')

export const numberTickerPlayground = createPlayground({
  control: NumberTicker,
  apiRows: copy.api,
  importsByPath: {
    'base-native/button': { Button },
    'base-native/number-ticker': { NumberTicker },
  },
  start: (
    <>
      <NumberTicker value={copy.sampleAmount} />
      <Button label={copy.next} variant="outline" onPress={showNext} />
    </>
  ),
  kinds: { value: { type: 'number', least: 0, most: 100000, step: 250 } },
})

import { View } from 'react-native'
import { Button } from 'touchmade/button'
import { NumberTicker } from 'touchmade/number-ticker'
import { Progress } from 'touchmade/progress'
import {
  changesSettingTo,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

const showNext = changesSettingTo('value', 49500, 'handleNextPress')

const numberAndButton = { width: 200, gap: 16 }

export const numberTickerPlayground = createPlayground({
  control: NumberTicker,
  apiRows: copy.api,
  otherKitParts: [Progress],
  importsByPath: {
    'touchmade/button': { Button },
    'touchmade/number-ticker': { NumberTicker },
    'react-native': { View },
  },
  start: (
    <View style={numberAndButton}>
      <NumberTicker value={copy.sampleAmount} />
      <Button label={copy.next} variant="outline" onPress={showNext} />
    </View>
  ),
  kinds: { value: { type: 'number', least: 0, most: 100000, step: 250 } },
})

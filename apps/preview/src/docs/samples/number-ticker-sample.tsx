import { NumberTicker } from 'base-native/number-ticker'
import { View } from 'react-native'

import copy from '@/copy/number-ticker.json'

export function NumberTickerSample() {
  return (
    <View>
      <NumberTicker value={copy.sampleAmount} />
    </View>
  )
}

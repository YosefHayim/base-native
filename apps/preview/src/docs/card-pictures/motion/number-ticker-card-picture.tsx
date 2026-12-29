import { View } from 'react-native'
import { NumberTicker } from 'touchmade/number-ticker'

import copy from '@/copy/number-ticker.json'

export function NumberTickerCardPicture() {
  return (
    <View>
      <NumberTicker value={copy.sampleAmount} />
    </View>
  )
}

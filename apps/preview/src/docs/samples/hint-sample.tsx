import { Button } from 'base-native/button'
import { Hint } from 'base-native/hint'
import { View } from 'react-native'

import copy from '@/copy/hint.json'

export function HintSample() {
  return (
    <View>
      <Hint entrance="none" message={copy.message}>
        <Button entrance="none" label={copy.button} variant="primary" />
      </Hint>
    </View>
  )
}

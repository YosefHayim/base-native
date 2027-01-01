import { View } from 'react-native'
import { Button } from 'touchmade/button'
import { Hint } from 'touchmade/hint'

import copy from './words.json'

export function HintCardPicture() {
  return (
    <View>
      <Hint entrance="none" message={copy.message}>
        <Button entrance="none" label={copy.button} variant="primary" />
      </Hint>
    </View>
  )
}

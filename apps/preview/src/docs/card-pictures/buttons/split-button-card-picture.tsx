import { StyleSheet } from 'react-native'
import { SplitButton } from 'touchmade/split-button'

import copy from '@/copy/split-button.json'

function doNothing() {}

const ACTIONS = [
  { label: copy.sampleCopy, onPress: doNothing },
  { label: copy.sampleTemplate, onPress: doNothing },
]

export function SplitButtonCardPicture() {
  return (
    <SplitButton
      actions={ACTIONS}
      label={copy.sampleLabel}
      onPress={doNothing}
      size="lg"
      style={looks.button}
    />
  )
}

const looks = StyleSheet.create({
  button: {
    alignSelf: 'center',
  },
})

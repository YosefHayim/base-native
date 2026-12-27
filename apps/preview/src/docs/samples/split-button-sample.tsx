import { SplitButton } from 'base-native/split-button'
import { StyleSheet } from 'react-native'

import copy from '@/copy/split-button.json'

function doNothing() {}

const ACTIONS = [
  { label: copy.sampleCopy, onPress: doNothing },
  { label: copy.sampleTemplate, onPress: doNothing },
]

export function SplitButtonSample() {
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

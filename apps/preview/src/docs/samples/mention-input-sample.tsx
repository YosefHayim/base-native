import { MentionInput } from 'base-native/mention-input'
import { StyleSheet } from 'react-native'

import copy from '@/copy/mention-input.json'

export function MentionInputSample() {
  return (
    <MentionInput
      defaultValue={copy.filled}
      label={copy.fieldLabel}
      people={copy.people}
      style={looks.field}
    />
  )
}

const looks = StyleSheet.create({
  field: {
    width: 200,
    alignSelf: 'center',
  },
})

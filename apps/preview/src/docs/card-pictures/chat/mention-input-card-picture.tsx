import { StyleSheet } from 'react-native'
import { MentionInput } from 'touchmade/mention-input'

import copy from '@/copy/mention-input.json'

import { giveFace } from '@/docs/example-apps/example-people'

export function MentionInputCardPicture() {
  return (
    <MentionInput
      defaultValue={copy.filled}
      label={copy.fieldLabel}
      people={copy.people.map(giveFace)}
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

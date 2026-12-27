import { EditableText } from 'base-native/editable-text'
import { StyleSheet } from 'react-native'

import copy from '@/copy/editable-text.json'

export function EditableTextSample() {
  return (
    <EditableText
      defaultValue={copy.titleText}
      entrance="none"
      label={copy.titleLabel}
      textStyle={looks.title}
    />
  )
}

const looks = StyleSheet.create({
  title: {
    fontSize: 17,
    fontWeight: '600',
  },
})

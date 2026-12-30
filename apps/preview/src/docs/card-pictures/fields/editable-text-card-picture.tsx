import { StyleSheet } from 'react-native'
import { EditableText } from 'touchmade/editable-text'

import copy from '@/copy/editable-text.json'

export function EditableTextCardPicture() {
  return (
    <EditableText
      defaultValue={copy.titleText}
      entrance="none"
      label={copy.titleLabel}
      textStyle={styles.title}
    />
  )
}

const styles = StyleSheet.create({
  title: {
    fontSize: 17,
    fontWeight: '600',
  },
})

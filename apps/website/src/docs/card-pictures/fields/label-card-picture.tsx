import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Label } from 'touchmade/label'

import copy from '@/copy/label.json'

export function LabelCardPicture() {
  return (
    <View style={styles.stack}>
      <Label entrance="none" htmlFor={copy.controlId}>
        {copy.words}
      </Label>
      <View style={styles.field}>
        <Text style={styles.placeholder}>{placeholder}</Text>
      </View>
    </View>
  )
}

const placeholder = 'name@example.com'

const styles = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    gap: design.actionGap,
  },
  field: {
    justifyContent: 'center',
    minHeight: design.controlHeight,
    paddingHorizontal: design.fieldPaddingHorizontal,
    borderWidth: 1,
    borderColor: design.input,
    borderRadius: design.radiusMedium,
  },
  placeholder: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})

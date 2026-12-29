import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Label } from 'touchmade/label'

import copy from '@/copy/label.json'

export function LabelCardPicture() {
  return (
    <View style={looks.stack}>
      <Label entrance="none" htmlFor={copy.controlId}>
        {copy.words}
      </Label>
      <View style={looks.field}>
        <Text style={looks.placeholder}>{placeholder}</Text>
      </View>
    </View>
  )
}

const placeholder = 'name@example.com'

const looks = StyleSheet.create({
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

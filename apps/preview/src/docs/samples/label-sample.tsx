import { design } from 'base-native/design'
import { Label } from 'base-native/label'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/label.json'

export function LabelSample() {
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
const borderWidth = 1

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    gap: design.actionGap,
  },
  field: {
    justifyContent: 'center',
    minHeight: design.controlHeight,
    paddingHorizontal: design.fieldPaddingHorizontal,
    borderWidth,
    borderColor: design.input,
    borderRadius: design.radiusMedium,
  },
  placeholder: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})

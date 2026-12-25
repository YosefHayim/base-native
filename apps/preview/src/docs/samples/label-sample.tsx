import { Label } from 'base-native/label'
import { theme } from 'base-native/theme'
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
    gap: theme.actionGap,
  },
  field: {
    justifyContent: 'center',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    borderWidth,
    borderColor: theme.input,
    borderRadius: theme.radiusMedium,
  },
  placeholder: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

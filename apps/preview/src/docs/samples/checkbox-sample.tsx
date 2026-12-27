import { CheckMark } from 'base-native/check-mark'
import { Checkbox } from 'base-native/checkbox'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/checkbox.json'

export function CheckboxSample() {
  return (
    <View style={looks.line}>
      <Checkbox entrance="none" label={copy.acceptLabel}>
        <CheckMark color={theme.primaryForeground} />
      </Checkbox>
      <Text style={looks.label}>{copy.acceptLabel}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  line: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  label: {
    flexShrink: 1,
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

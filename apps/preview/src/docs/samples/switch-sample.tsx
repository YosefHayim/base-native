import { Switch } from 'base-native/switch'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import en from '@/en.json'

export function SwitchSample() {
  function handleSwitchToggle() {}

  return (
    <View style={looks.line}>
      <Text style={looks.label}>{en.switchLabel}</Text>
      <Switch
        entrance="none"
        label={en.switchLabel}
        checked={false}
        onCheckedChange={handleSwitchToggle}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  line: {
    alignItems: 'center',
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

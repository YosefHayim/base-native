import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Switch } from 'touchmade/switch'

import en from '@/en.json'

export function SwitchCardPicture() {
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
    color: design.foreground,
    fontSize: design.labelSize,
  },
})

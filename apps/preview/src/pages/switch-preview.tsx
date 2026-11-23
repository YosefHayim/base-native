import { Switch } from 'base-native/switch'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import en from '../en.json'

export function SwitchPreview() {
  const [isOn, setIsOn] = useState(false)

  function handleToggle(nextIsOn: boolean) {
    setIsOn(nextIsOn)
  }

  function ignoreToggle() {}

  return (
    <View style={looks.stack}>
      <View style={looks.row}>
        <Text style={looks.label}>{en.switchLabel}</Text>
        <Switch isDisabled={false} isOn={isOn} onToggle={handleToggle} />
      </View>
      <View style={looks.row}>
        <Text style={looks.label}>{en.switchDisabledLabel}</Text>
        <Switch isDisabled isOn={false} onToggle={ignoreToggle} />
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    gap: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: 240,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

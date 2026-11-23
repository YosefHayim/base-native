import { Switch, type SwitchSize } from 'base-native/switch'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import en from '../en.json'

interface SwitchSampleProps {
  label: string
  size: SwitchSize
  isDisabled: boolean
}

const SWITCH_SAMPLES: readonly SwitchSampleProps[] = [
  { label: en.switchLabel, size: 'medium', isDisabled: false },
  { label: en.switchSmallLabel, size: 'small', isDisabled: false },
  { label: en.switchDisabledLabel, size: 'medium', isDisabled: true },
]

function SwitchSample({ label, size, isDisabled }: SwitchSampleProps) {
  const [isOn, setIsOn] = useState(false)

  function handleToggle(nextIsOn: boolean) {
    setIsOn(nextIsOn)
  }

  return (
    <View style={looks.line}>
      <Text style={looks.label}>{label}</Text>
      <Switch
        isDisabled={isDisabled}
        isOn={isOn}
        size={size}
        onToggle={handleToggle}
      />
    </View>
  )
}

function renderSwitchSample(sample: SwitchSampleProps) {
  return (
    <SwitchSample
      key={sample.label}
      isDisabled={sample.isDisabled}
      label={sample.label}
      size={sample.size}
    />
  )
}

export function SwitchPreview() {
  return (
    <View style={looks.stack}>{SWITCH_SAMPLES.map(renderSwitchSample)}</View>
  )
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
  },
  line: {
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

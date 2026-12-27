import { design } from 'base-native/design'
import { Switch, type SwitchSize } from 'base-native/switch'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import en from '../en.json'

const MEDIUM_SWITCH: SwitchSize = 'md'
const SWITCH_ENABLED = false

interface SwitchSample {
  name: string
  label: string
  api: string
  size: SwitchSize
  isDisabled: boolean
}

interface SwitchLineProps {
  label: string
  size: SwitchSize
  isDisabled: boolean
}

function SwitchLine({ label, size, isDisabled }: SwitchLineProps) {
  const [isOn, setIsOn] = useState(SWITCH_ENABLED)

  function handleToggle(nextIsOn: boolean) {
    setIsOn(nextIsOn)
  }

  return (
    <View style={looks.line}>
      <Text style={looks.label}>{label}</Text>
      <Switch
        entrance="none"
        label={label}
        disabled={isDisabled}
        checked={isOn}
        size={size}
        onCheckedChange={handleToggle}
      />
    </View>
  )
}

function showSwitchSample(sample: SwitchSample) {
  return (
    <SampleCase
      key={sample.name}
      api={sample.api}
      name={sample.name}
      span="third"
    >
      <SwitchLine
        isDisabled={sample.isDisabled}
        label={sample.label}
        size={sample.size}
      />
    </SampleCase>
  )
}

export function SwitchPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={en.switchStatesNote} title={en.switchStatesTitle}>
        {SWITCH_SAMPLES.map(showSwitchSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  line: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: design.labelSize,
  },
})

const SWITCH_SAMPLES: readonly SwitchSample[] = [
  {
    name: en.switchMediumName,
    label: en.switchLabel,
    api: en.switchMediumApi,
    size: MEDIUM_SWITCH,
    isDisabled: SWITCH_ENABLED,
  },
  {
    name: en.switchSmallLabel,
    label: en.switchSmallLabel,
    api: en.switchSmallApi,
    size: 'sm',
    isDisabled: SWITCH_ENABLED,
  },
  {
    name: en.switchDisabledLabel,
    label: en.switchDisabledLabel,
    api: en.switchDisabledApi,
    size: MEDIUM_SWITCH,
    isDisabled: true,
  },
]

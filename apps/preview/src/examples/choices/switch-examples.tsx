import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Switch, type SwitchSize } from 'touchmade/switch'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import en from '@/en.json'

const MEDIUM_SWITCH: SwitchSize = 'md'
const SWITCH_ENABLED = false

interface SwitchExample {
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
    <View style={styles.line}>
      <Text style={styles.label}>{label}</Text>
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

function showSwitchExample(example: SwitchExample) {
  return (
    <ExampleCase
      key={example.name}
      api={example.api}
      name={example.name}
      span="third"
    >
      <SwitchLine
        isDisabled={example.isDisabled}
        label={example.label}
        size={example.size}
      />
    </ExampleCase>
  )
}

export function SwitchExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={en.switchStatesNote} title={en.switchStatesTitle}>
        {SWITCH_EXAMPLES.map(showSwitchExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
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

const SWITCH_EXAMPLES: readonly SwitchExample[] = [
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

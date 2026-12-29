import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Checkbox } from 'touchmade/checkbox'
import { design } from 'touchmade/design'
import copy from '@/copy/checkbox.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

type CheckboxExampleKind = 'choice' | 'disabled' | 'mixed'

interface CheckboxExampleProps {
  kind: CheckboxExampleKind
  name: string
  label: string
  api: string
}

const CHECKBOX_EXAMPLES: readonly CheckboxExampleProps[] = [
  {
    kind: 'choice',
    name: copy.choiceName,
    label: copy.acceptLabel,
    api: copy.choiceApi,
  },
  {
    kind: 'disabled',
    name: copy.disabledName,
    label: copy.disabledLabel,
    api: copy.disabledApi,
  },
  {
    kind: 'mixed',
    name: copy.mixedName,
    label: copy.mixedLabel,
    api: copy.mixedApi,
  },
]

function CheckboxExample({ kind, label }: CheckboxExampleProps) {
  const [isAccepted, setIsAccepted] = useState(false)

  function handleCheckedChange(nextChecked: boolean) {
    setIsAccepted(nextChecked)
  }

  function showCheckbox() {
    const isDisabledExample = kind == 'disabled'

    if (isDisabledExample) {
      return (
        <Checkbox checked disabled entrance="none">
          {copy.checkedMark}
        </Checkbox>
      )
    }

    const isMixedExample = kind == 'mixed'

    if (isMixedExample) {
      return (
        <Checkbox checked="indeterminate" entrance="none">
          {copy.mixedMark}
        </Checkbox>
      )
    }

    return (
      <Checkbox
        checked={isAccepted}
        entrance="none"
        onCheckedChange={handleCheckedChange}
      >
        {copy.checkedMark}
      </Checkbox>
    )
  }

  const chosenCheckbox = showCheckbox()

  return (
    <View style={looks.line}>
      {chosenCheckbox}
      <Text style={looks.label}>{label}</Text>
    </View>
  )
}

function showCheckboxExample(example: CheckboxExampleProps) {
  return (
    <ExampleCase
      key={example.kind}
      api={example.api}
      name={example.name}
      span="third"
    >
      <CheckboxExample
        api={example.api}
        kind={example.kind}
        label={example.label}
        name={example.name}
      />
    </ExampleCase>
  )
}

export function CheckboxExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        {CHECKBOX_EXAMPLES.map(showCheckboxExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  line: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
  label: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: design.labelSize,
  },
})

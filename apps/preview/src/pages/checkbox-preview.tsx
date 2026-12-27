import { Checkbox } from 'base-native/checkbox'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/checkbox.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

type CheckboxSampleKind = 'choice' | 'disabled' | 'mixed'

interface CheckboxSampleProps {
  kind: CheckboxSampleKind
  name: string
  label: string
  api: string
}

const CHECKBOX_SAMPLES: readonly CheckboxSampleProps[] = [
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

function CheckboxSample({ kind, label }: CheckboxSampleProps) {
  const [isAccepted, setIsAccepted] = useState(false)

  function handleCheckedChange(nextChecked: boolean) {
    setIsAccepted(nextChecked)
  }

  function showCheckbox() {
    const isDisabledSample = kind == 'disabled'

    if (isDisabledSample) {
      return (
        <Checkbox checked disabled entrance="none">
          {copy.checkedMark}
        </Checkbox>
      )
    }

    const isMixedSample = kind == 'mixed'

    if (isMixedSample) {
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

function showCheckboxSample(sample: CheckboxSampleProps) {
  return (
    <SampleCase
      key={sample.kind}
      api={sample.api}
      name={sample.name}
      span="third"
    >
      <CheckboxSample
        api={sample.api}
        kind={sample.kind}
        label={sample.label}
        name={sample.name}
      />
    </SampleCase>
  )
}

export function CheckboxPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        {CHECKBOX_SAMPLES.map(showCheckboxSample)}
      </SampleGroup>
    </SampleBoard>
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

import { Checkbox } from 'base-native/checkbox'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/checkbox.json'

type CheckboxSampleKind = 'choice' | 'disabled' | 'mixed'

interface CheckboxSampleProps {
  kind: CheckboxSampleKind
  label: string
}

const CHECKBOX_SAMPLES: readonly CheckboxSampleProps[] = [
  { kind: 'choice', label: copy.acceptLabel },
  { kind: 'disabled', label: copy.disabledLabel },
  { kind: 'mixed', label: copy.mixedLabel },
]

function CheckboxSample({ kind, label }: CheckboxSampleProps) {
  const [isAccepted, setIsAccepted] = useState(false)

  function handleCheckedChange(nextChecked: boolean) {
    setIsAccepted(nextChecked)
  }

  function showCheckbox() {
    const isDisabledSample = kind == 'disabled'

    if (isDisabledSample) {
      return <Checkbox disabled />
    }

    const isMixedSample = kind == 'mixed'

    if (isMixedSample) {
      return <Checkbox checked="indeterminate">{copy.mixedMark}</Checkbox>
    }

    return (
      <Checkbox checked={isAccepted} onCheckedChange={handleCheckedChange}>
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
    <CheckboxSample key={sample.kind} kind={sample.kind} label={sample.label} />
  )
}

export function CheckboxPreview() {
  return (
    <View style={looks.stack}>{CHECKBOX_SAMPLES.map(showCheckboxSample)}</View>
  )
}

const looks = StyleSheet.create({
  stack: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

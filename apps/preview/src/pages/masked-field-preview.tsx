import { type MaskKind, MaskedField } from 'base-native/masked-field'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/masked-field.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface MaskSample {
  api: string
  digits: string
  label: string
  maskKind: MaskKind
  name: string
  placeholder: string
}

interface MaskedControlProps {
  digits: string
  label: string
  maskKind: MaskKind
  placeholder: string
}

const MASK_SAMPLES: readonly MaskSample[] = [
  {
    api: copy.phoneApi,
    digits: copy.phoneDigits,
    label: copy.phone,
    maskKind: 'phone',
    name: copy.phone,
    placeholder: copy.phonePlaceholder,
  },
  {
    api: copy.dateApi,
    digits: copy.dateDigits,
    label: copy.date,
    maskKind: 'date',
    name: copy.date,
    placeholder: copy.datePlaceholder,
  },
  {
    api: copy.cardApi,
    digits: copy.cardDigits,
    label: copy.card,
    maskKind: 'card',
    name: copy.card,
    placeholder: copy.cardPlaceholder,
  },
]

function MaskedControl({
  digits,
  label,
  maskKind,
  placeholder,
}: MaskedControlProps) {
  const [typedDigits, setTypedDigits] = useState(digits)

  function handleType(nextDigits: string) {
    setTypedDigits(nextDigits)
  }

  return (
    <View style={looks.field}>
      <MaskedField
        digits={typedDigits}
        entrance="none"
        label={label}
        maskKind={maskKind}
        placeholder={placeholder}
        onType={handleType}
      />
    </View>
  )
}

function showMaskSample(sample: MaskSample) {
  return (
    <SampleCase
      key={sample.maskKind}
      api={sample.api}
      name={sample.name}
      span="half"
    >
      <MaskedControl
        digits={sample.digits}
        label={sample.label}
        maskKind={sample.maskKind}
        placeholder={sample.placeholder}
      />
    </SampleCase>
  )
}

export function MaskedFieldPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.masksNote} title={copy.masksTitle}>
        {MASK_SAMPLES.map(showMaskSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  field: {
    width: '100%',
  },
})

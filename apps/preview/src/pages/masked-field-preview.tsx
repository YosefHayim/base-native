import { MaskedField, type MaskKind } from 'base-native/masked-field'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/masked-field.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

interface MaskSample {
  api: string
  digits: string
  label: string
  maskKind: MaskKind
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
    placeholder: copy.phonePlaceholder,
  },
  {
    api: copy.dateApi,
    digits: copy.dateDigits,
    label: copy.date,
    maskKind: 'date',
    placeholder: copy.datePlaceholder,
  },
  {
    api: copy.cardApi,
    digits: copy.cardDigits,
    label: copy.card,
    maskKind: 'card',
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
        value={typedDigits}
        entrance="none"
        label={label}
        kind={maskKind}
        placeholder={placeholder}
        onChangeText={handleType}
      />
    </View>
  )
}

function showMaskSample(sample: MaskSample) {
  return (
    <SampleCase
      key={sample.maskKind}
      api={sample.api}
      name={sample.label}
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
  useEffect(installThemeColors, [])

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

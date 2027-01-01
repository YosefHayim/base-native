import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { MaskedField, type MaskKind } from 'touchmade/masked-field'
import copy from '@/copy/masked-field.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

installThemeColors()

interface MaskExample {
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

const MASK_EXAMPLES: readonly MaskExample[] = [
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
    <View style={styles.field}>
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

function showMaskExample(example: MaskExample) {
  return (
    <ExampleCase
      key={example.maskKind}
      api={example.api}
      name={example.label}
      span="half"
    >
      <MaskedControl
        digits={example.digits}
        label={example.label}
        maskKind={example.maskKind}
        placeholder={example.placeholder}
      />
    </ExampleCase>
  )
}

export function MaskedFieldExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.masksNote} title={copy.masksTitle}>
        {MASK_EXAMPLES.map(showMaskExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  field: {
    width: '100%',
  },
})

import { type FieldKind, TextField } from 'base-native/text-field'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/text-field.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import en from '../en.json'

const EMPTY_TYPED = ''
const FIELD_VALID = false

interface FieldSample {
  name: string
  label: string
  placeholder: string
  api: string
  fieldKind: FieldKind
  isInvalid: boolean
  initialWords: string
}

interface FieldControlProps {
  label: string
  placeholder: string
  fieldKind: FieldKind
  isInvalid: boolean
  initialWords: string
}

function FieldControl({
  label,
  placeholder,
  fieldKind,
  isInvalid,
  initialWords,
}: FieldControlProps) {
  const [fieldWords, setFieldWords] = useState(initialWords)

  function handleType(nextWords: string) {
    setFieldWords(nextWords)
  }

  return (
    <View style={looks.field}>
      <TextField
        entrance="none"
        fieldKind={fieldKind}
        isInvalid={isInvalid}
        label={label}
        placeholder={placeholder}
        typedText={fieldWords}
        onType={handleType}
      />
    </View>
  )
}

function showFieldSample(sample: FieldSample) {
  return (
    <SampleCase
      key={sample.fieldKind}
      api={sample.api}
      name={sample.name}
      span="half"
    >
      <FieldControl
        fieldKind={sample.fieldKind}
        initialWords={sample.initialWords}
        isInvalid={sample.isInvalid}
        label={sample.label}
        placeholder={sample.placeholder}
      />
    </SampleCase>
  )
}

export function TextFieldPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={en.textFieldKindsNote} title={en.textFieldKindsTitle}>
        {FIELD_SAMPLES.map(showFieldSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  field: {
    width: '100%',
  },
})

const FIELD_SAMPLES: readonly FieldSample[] = [
  {
    name: en.textFieldTextName,
    label: en.textFieldLabel,
    placeholder: en.textFieldPlaceholder,
    api: en.textFieldTextApi,
    fieldKind: 'text',
    isInvalid: FIELD_VALID,
    initialWords: copy.showcaseName,
  },
  {
    name: en.textFieldEmailName,
    label: en.textFieldEmailLabel,
    placeholder: en.textFieldEmailPlaceholder,
    api: en.textFieldEmailApi,
    fieldKind: 'email',
    isInvalid: true,
    initialWords: en.textFieldInvalidSample,
  },
  {
    name: en.textFieldPasswordName,
    label: en.textFieldPasswordLabel,
    placeholder: en.textFieldPasswordPlaceholder,
    api: en.textFieldPasswordApi,
    fieldKind: 'password',
    isInvalid: FIELD_VALID,
    initialWords: EMPTY_TYPED,
  },
]

import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { type FieldKind, TextField } from 'touchmade/text-field'
import copy from '@/copy/text-field.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import en from '@/en.json'

const EMPTY_TYPED = ''
const FIELD_VALID = false

interface FieldExample {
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
    <View style={styles.field}>
      <TextField
        entrance="none"
        kind={fieldKind}
        invalid={isInvalid}
        label={label}
        placeholder={placeholder}
        value={fieldWords}
        onChangeText={handleType}
      />
    </View>
  )
}

function showFieldExample(example: FieldExample) {
  return (
    <ExampleCase
      key={example.fieldKind}
      api={example.api}
      name={example.name}
      span="half"
    >
      <FieldControl
        fieldKind={example.fieldKind}
        initialWords={example.initialWords}
        isInvalid={example.isInvalid}
        label={example.label}
        placeholder={example.placeholder}
      />
    </ExampleCase>
  )
}

export function TextFieldExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={en.textFieldKindsNote} title={en.textFieldKindsTitle}>
        {FIELD_EXAMPLES.map(showFieldExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  field: {
    width: '100%',
  },
})

const FIELD_EXAMPLES: readonly FieldExample[] = [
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

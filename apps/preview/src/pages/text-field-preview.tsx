import { type FieldKind, TextField } from 'base-native/text-field'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import en from '../en.json'

interface FieldSampleProps {
  label: string
  placeholder: string
  fieldKind: FieldKind
  isInvalid: boolean
  initialTypedText: string
}

const FIELD_SAMPLES: readonly FieldSampleProps[] = [
  {
    label: en.textFieldLabel,
    placeholder: en.textFieldPlaceholder,
    fieldKind: 'text',
    isInvalid: false,
    initialTypedText: '',
  },
  {
    label: en.textFieldEmailLabel,
    placeholder: en.textFieldEmailPlaceholder,
    fieldKind: 'email',
    isInvalid: true,
    initialTypedText: en.textFieldInvalidSample,
  },
  {
    label: en.textFieldPasswordLabel,
    placeholder: en.textFieldPasswordPlaceholder,
    fieldKind: 'password',
    isInvalid: false,
    initialTypedText: '',
  },
]

function FieldSample({
  label,
  placeholder,
  fieldKind,
  isInvalid,
  initialTypedText,
}: FieldSampleProps) {
  const [typedText, setTypedText] = useState(initialTypedText)

  function handleType(nextTypedText: string) {
    setTypedText(nextTypedText)
  }

  return (
    <TextField
      fieldKind={fieldKind}
      isInvalid={isInvalid}
      label={label}
      placeholder={placeholder}
      typedText={typedText}
      onType={handleType}
    />
  )
}

function renderFieldSample(sample: FieldSampleProps) {
  return (
    <FieldSample
      key={sample.fieldKind}
      fieldKind={sample.fieldKind}
      initialTypedText={sample.initialTypedText}
      isInvalid={sample.isInvalid}
      label={sample.label}
      placeholder={sample.placeholder}
    />
  )
}

export function TextFieldPreview() {
  return <View style={looks.stack}>{FIELD_SAMPLES.map(renderFieldSample)}</View>
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
    width: '100%',
    maxWidth: 320,
  },
})

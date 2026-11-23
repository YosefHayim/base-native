import { TextField } from 'base-native/text-field'
import { useState } from 'react'

import en from '../en.json'

export function TextFieldPreview() {
  const [writtenText, setWrittenText] = useState('')

  function handleWrite(nextWrittenText: string) {
    setWrittenText(nextWrittenText)
  }

  return (
    <TextField
      label={en.textFieldLabel}
      placeholder={en.textFieldPlaceholder}
      writtenText={writtenText}
      onWrite={handleWrite}
    />
  )
}

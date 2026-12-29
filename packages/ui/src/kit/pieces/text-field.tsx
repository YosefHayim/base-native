import { useState } from 'react'
import { TextField } from 'touchmade/text-field'

export function TextFieldPiece() {
  const [name, setName] = useState('')

  return (
    <TextField
      label="Your name"
      placeholder="Noa Levi"
      value={name}
      onChangeText={setName}
    />
  )
}

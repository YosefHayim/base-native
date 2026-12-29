import { useState } from 'react'
import { SplitButton } from 'touchmade/split-button'

export function SplitButtonPiece() {
  const [label, setLabel] = useState('Save')

  function handleSave() {
    setLabel('Saved')
  }

  return (
    <SplitButton
      actions={[
        { label: 'Save a copy', onPress: handleSave },
        { label: 'Save and close', onPress: handleSave },
      ]}
      label={label}
      size="lg"
      onPress={handleSave}
    />
  )
}

import { Button } from 'base-native/button'
import { Dialog } from 'base-native/dialog'
import { useState } from 'react'

import en from '../en.json'

export function DialogPreview() {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpenPress() {
    setIsOpen(true)
  }

  function handleOpenChange(nextIsOpen: boolean) {
    setIsOpen(nextIsOpen)
  }

  function handleClosePress() {
    setIsOpen(false)
  }

  return (
    <>
      <Button
        label={en.dialogOpen}
        variant="primary"
        onPress={handleOpenPress}
      />
      <Dialog
        closeLabel={en.dialogClose}
        isOpen={isOpen}
        message={en.dialogMessage}
        title={en.dialogCardTitle}
        onOpenChange={handleOpenChange}
      >
        <Button
          label={en.dialogCancel}
          variant="outline"
          onPress={handleClosePress}
        />
        <Button
          label={en.dialogSave}
          variant="primary"
          onPress={handleClosePress}
        />
      </Dialog>
    </>
  )
}

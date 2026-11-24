import { Button } from 'base-native/button'
import { Dialog } from 'base-native/dialog'
import { useState } from 'react'

import copy from '@/copy/dialog.json'

interface DialogPreviewProps {
  startsOpen?: boolean
}

export function DialogPreview({ startsOpen = true }: DialogPreviewProps) {
  const [isOpen, setIsOpen] = useState(startsOpen)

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
      <Button label={copy.open} variant="primary" onPress={handleOpenPress} />
      <Dialog
        closeLabel={copy.close}
        isOpen={isOpen}
        layout="horizontal"
        message={copy.message}
        title={copy.cardTitle}
        onOpenChange={handleOpenChange}
      >
        <Button
          label={copy.cancel}
          variant="outline"
          onPress={handleClosePress}
        />
        <Button
          label={copy.save}
          variant="primary"
          onPress={handleClosePress}
        />
      </Dialog>
    </>
  )
}

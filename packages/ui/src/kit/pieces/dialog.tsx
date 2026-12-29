import { useState } from 'react'
import { Button } from 'touchmade/button'
import { Dialog } from 'touchmade/dialog'

export function DialogPiece() {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpen() {
    setIsOpen(true)
  }

  function handleClose() {
    setIsOpen(false)
  }

  return (
    <>
      <Button label="Invite somebody" variant="outline" onPress={handleOpen} />
      <Dialog
        closeLabel="Close"
        description="They get an email with a link."
        open={isOpen}
        title="Invite Maya"
        onOpenChange={setIsOpen}
      >
        <Button label="Send" onPress={handleClose} />
      </Dialog>
    </>
  )
}

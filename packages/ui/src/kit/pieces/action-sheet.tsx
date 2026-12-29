import { useState } from 'react'
import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
  ActionSheetPanel,
} from 'touchmade/action-sheet'
import { Button } from 'touchmade/button'

export function ActionSheetPiece() {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpen() {
    setIsOpen(true)
  }

  return (
    <>
      <Button label="More" variant="outline" onPress={handleOpen} />
      <ActionSheet open={isOpen} onOpenChange={setIsOpen}>
        <ActionSheetPanel>
          <ActionSheetGroup>
            <ActionSheetChoice label="Share" />
            <ActionSheetChoice label="Delete" variant="destructive" />
          </ActionSheetGroup>
          <ActionSheetCancel label="Cancel" />
        </ActionSheetPanel>
      </ActionSheet>
    </>
  )
}

import { Button } from 'base-native/button'
import { Dialog } from 'base-native/dialog'
import { useState } from 'react'
import copy from '@/copy/dialog.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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
    <SampleBoard>
      <SampleGroup note={copy.noteNote} title={copy.noteTitle}>
        <SampleCase api={copy.noteApi} name={copy.noteName} span="third">
          <Button
            entrance="none"
            label={copy.open}
            variant="primary"
            onPress={handleOpenPress}
          />

          <Dialog
            closeLabel={copy.close}
            entrance="none"
            isOpen={isOpen}
            layout="horizontal"
            message={copy.message}
            title={copy.cardTitle}
            onOpenChange={handleOpenChange}
          >
            <Button
              entrance="none"
              label={copy.cancel}
              variant="outline"
              onPress={handleClosePress}
            />
            <Button
              entrance="none"
              label={copy.save}
              variant="primary"
              onPress={handleClosePress}
            />
          </Dialog>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

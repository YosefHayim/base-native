import { Button } from 'base-native/button'
import { Dialog } from 'base-native/dialog'
import { useState } from 'react'
import { useWindowDimensions } from 'react-native'
import copy from '@/copy/dialog.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface DialogPreviewProps {
  startsOpen?: boolean
}

export function DialogPreview({ startsOpen = true }: DialogPreviewProps) {
  const [isOpen, setIsOpen] = useState(startsOpen)
  const viewport = useWindowDimensions()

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
            open={isOpen}
            layout={pickNoteLayout(viewport.width)}
            description={copy.message}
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

// The side plate leaves too little room for the words on a phone.
function pickNoteLayout(windowWidth: number) {
  if (windowWidth < PHONE_WIDTH_LIMIT) {
    return 'stacked'
  }

  return 'horizontal'
}

const PHONE_WIDTH_LIMIT = 640

import { Button } from 'base-native/button'
import { ShareSheet } from 'base-native/share-sheet'
import { useState } from 'react'

import copy from '@/copy/share-sheet.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ShareSheetPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.peopleApi} name={copy.peopleName} span="half">
          <PeopleExample />
        </SampleCase>

        <SampleCase api={copy.actionsApi} name={copy.actionsName} span="half">
          <ActionsExample />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function PeopleExample() {
  const [isOpen, setIsOpen] = useState(false)

  function openSheet() {
    setIsOpen(true)
  }

  return (
    <>
      <Button entrance="none" label={copy.open} onPress={openSheet} />
      <ShareSheet
        onOpenChange={setIsOpen}
        open={isOpen}
        people={[
          { id: 'noa', name: copy.noa },
          { id: 'omar', name: copy.omar },
        ]}
        targets={[
          { id: 'messages', label: copy.messages, icon: 'chat' },
          { id: 'mail', label: copy.mail, icon: 'mail' },
        ]}
        title={copy.recipe}
        url={copy.address}
      />
    </>
  )
}

function ActionsExample() {
  const [isOpen, setIsOpen] = useState(false)

  function openSheet() {
    setIsOpen(true)
  }

  return (
    <>
      <Button
        entrance="none"
        label={copy.more}
        onPress={openSheet}
        variant="outline"
      />
      <ShareSheet
        actions={[
          { id: 'download', label: copy.download, icon: 'download' },
          { id: 'print', label: copy.print, icon: 'print' },
          {
            id: 'delete',
            label: copy.delete,
            icon: 'delete',
            variant: 'destructive',
          },
        ]}
        onOpenChange={setIsOpen}
        open={isOpen}
        title={copy.photo}
      />
    </>
  )
}

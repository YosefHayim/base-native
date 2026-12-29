import { useState } from 'react'
import { Button } from 'touchmade/button'
import { ShareSheet } from 'touchmade/share-sheet'

import copy from '@/copy/share-sheet.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { giveFace } from '@/docs/example-apps/example-people'

export function ShareSheetExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.peopleApi} name={copy.peopleName} span="half">
          <PeopleExample />
        </ExampleCase>

        <ExampleCase api={copy.actionsApi} name={copy.actionsName} span="half">
          <ActionsExample />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
          giveFace({ id: 'noa', name: copy.noa }),
          giveFace({ id: 'omar', name: copy.omar }),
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

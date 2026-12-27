import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { Dialog } from 'base-native/dialog'
import { Sheet, SheetContent, SheetTitle } from 'base-native/sheet'
import { useBackButton } from 'base-native/use-back-button'
import { useState } from 'react'
import { BackHandler, Platform, Text, View } from 'react-native'
import { expect, screen, spyOn, waitFor } from 'storybook/test'

import copy from '@/copy/dialog.json'

const TITLE = 'Where do you live?'

// Stands on the page of its window, as the list of a combobox does.
function ListOfCities() {
  const [isOpen, setIsOpen] = useState(false)

  function openList() {
    setIsOpen(true)
  }

  function closeList() {
    setIsOpen(false)
  }

  useBackButton(isOpen, closeList)

  return (
    <View>
      <Button entrance="none" label="Show choices" onPress={openList} />
      {isOpen && <Text>Jaffa</Text>}
    </View>
  )
}

function ListInASheet() {
  return (
    <Sheet defaultOpen>
      <SheetContent>
        <SheetTitle>{TITLE}</SheetTitle>
        <ListOfCities />
      </SheetContent>
    </Sheet>
  )
}

function ListInADialog() {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <Dialog
      closeLabel={copy.close}
      description={copy.message}
      open={isOpen}
      title={TITLE}
      onOpenChange={setIsOpen}
    >
      <ListOfCities />
    </Dialog>
  )
}

const meta = {
  title: 'Back button in a window',
  component: ListInASheet,
  parameters: { layout: 'fullscreen' },
  // Escape in a browser asks a window the same as the back button of a phone.
  beforeEach: function pretendToBeAndroid() {
    const browser = Platform.OS

    Platform.OS = 'android'
    spyOn(BackHandler, 'addEventListener').mockImplementation(
      function neverAsks() {
        return { remove() {} }
      },
    )

    return function putBrowserBack() {
      Platform.OS = browser
    }
  },
} satisfies Meta<typeof ListInASheet>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function closeListThenWindow({ userEvent }: PlayStep) {
  const showChoices = await screen.findByRole('button', {
    name: 'Show choices',
  })

  await userEvent.click(showChoices)
  await expect(await screen.findByText('Jaffa')).toBeInTheDocument()

  await userEvent.keyboard('{Escape}')
  await waitFor(function listIsClosed() {
    expect(screen.queryByText('Jaffa')).toBeNull()
  })
  await expect(screen.getByText(TITLE)).toBeInTheDocument()

  await userEvent.keyboard('{Escape}')
  await waitFor(function windowIsClosed() {
    expect(screen.queryByText(TITLE)).toBeNull()
  })
}

export const InASheet: Story = {
  play: closeListThenWindow,
}

export const InADialog: Story = {
  render: ListInADialog,
  play: closeListThenWindow,
}

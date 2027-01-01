import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { BackHandler, Dimensions, Platform, Text, View } from 'react-native'
import { expect, screen, spyOn, waitFor } from 'storybook/test'
import { ActionSheet, ActionSheetPanel } from 'touchmade/action-sheet'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
} from 'touchmade/alert-dialog'
import { Button } from 'touchmade/button'
import { CommandDialog } from 'touchmade/command'
import { Dialog } from 'touchmade/dialog'
import { ExpandingCard } from 'touchmade/expanding-card'
import { useBackButton } from 'touchmade/parts/use-back-button'
import { Sheet, SheetContent, SheetTitle } from 'touchmade/sheet'
import {
  Sidebar,
  SidebarContent,
  SidebarProvider,
  SidebarTrigger,
} from 'touchmade/sidebar'

import copy from '@/components/overlays/dialog/words.json'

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

function ListInAWarning() {
  return (
    <AlertDialog defaultOpen>
      <AlertDialogContent>
        <AlertDialogTitle>{TITLE}</AlertDialogTitle>
        <ListOfCities />
      </AlertDialogContent>
    </AlertDialog>
  )
}

function ListInASidebar() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <Text>{TITLE}</Text>
          <ListOfCities />
        </SidebarContent>
      </Sidebar>
      <SidebarTrigger />
    </SidebarProvider>
  )
}

function ListInAnOpenedCard() {
  return (
    <ExpandingCard defaultOpen picture={<View />} title="Delivery">
      <Text>{TITLE}</Text>
      <ListOfCities />
    </ExpandingCard>
  )
}

function ListInAnActionSheet() {
  return (
    <ActionSheet defaultOpen>
      <ActionSheetPanel>
        <Text>{TITLE}</Text>
        <ListOfCities />
      </ActionSheetPanel>
    </ActionSheet>
  )
}

function ListInACommandDialog() {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <CommandDialog
      description={copy.message}
      open={isOpen}
      title={TITLE}
      onOpenChange={setIsOpen}
    >
      <ListOfCities />
    </CommandDialog>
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

async function closeListFirst({ userEvent }: PlayStep) {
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
}

async function closeListThenWindow(step: PlayStep) {
  await closeListFirst(step)

  await step.userEvent.keyboard('{Escape}')
  await waitFor(function windowIsClosed() {
    expect(screen.queryByText(TITLE)).toBeNull()
  })
}

async function closeListAndKeepAsking(step: PlayStep) {
  await closeListFirst(step)

  await step.userEvent.keyboard('{Escape}')
  await expect(screen.getByText(TITLE)).toBeInTheDocument()
}

async function closeListThenSidebar(step: PlayStep) {
  await step.userEvent.click(
    await screen.findByRole('button', { name: 'Toggle sidebar' }),
  )

  await closeListThenWindow(step)
}

// A wide window keeps the sidebar beside the page.
function useNarrowPhone() {
  const phone = { ...Dimensions.get('window'), width: 390 }

  spyOn(Dimensions, 'get').mockReturnValue(phone)
}

export const InASheet: Story = {
  play: closeListThenWindow,
}

export const InADialog: Story = {
  render: ListInADialog,
  play: closeListThenWindow,
}

export const InAWarning: Story = {
  render: ListInAWarning,
  play: closeListAndKeepAsking,
}

export const InASidebar: Story = {
  beforeEach: useNarrowPhone,
  render: ListInASidebar,
  play: closeListThenSidebar,
}

export const InAnActionSheet: Story = {
  render: ListInAnActionSheet,
  play: closeListThenWindow,
}

export const InACommandDialog: Story = {
  render: ListInACommandDialog,
  play: closeListThenWindow,
}

export const InAnOpenedCard: Story = {
  render: ListInAnOpenedCard,
  play: closeListThenWindow,
}

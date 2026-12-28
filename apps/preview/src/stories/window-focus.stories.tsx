import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import { expect, fn, screen, waitFor } from 'storybook/test'
import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
  ActionSheetPanel,
  ActionSheetTrigger,
} from 'touchmade/action-sheet'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from 'touchmade/alert-dialog'
import { Button } from 'touchmade/button'
import {
  CommandDialog,
  CommandInput,
  CommandItem,
  CommandList,
} from 'touchmade/command'
import { Dialog } from 'touchmade/dialog'
import { Hint } from 'touchmade/hint'
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from 'touchmade/popover'

const WORDS = {
  open: 'Open',
  title: 'Cancel the table',
  detail: 'Rosa is told by email',
  close: 'Close',
  keep: 'Keep it',
  cancel: 'Cancel it',
  hint: 'Tap a table to move it',
}

const chooseAnswer = fn()

function OpenedDialog() {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpenPress() {
    setIsOpen(true)
  }

  return (
    <>
      <Button label={WORDS.open} onPress={handleOpenPress} />
      <Dialog
        closeLabel={WORDS.close}
        description={WORDS.detail}
        open={isOpen}
        title={WORDS.title}
        onOpenChange={setIsOpen}
      >
        <Button label={WORDS.cancel} onPress={chooseAnswer} />
      </Dialog>
    </>
  )
}

function OpenedActionSheet() {
  return (
    <ActionSheet>
      <ActionSheetTrigger>
        <Text>{WORDS.open}</Text>
      </ActionSheetTrigger>
      <ActionSheetPanel>
        <ActionSheetGroup title={WORDS.title}>
          <ActionSheetChoice label={WORDS.cancel} onPress={chooseAnswer} />
        </ActionSheetGroup>
        <ActionSheetCancel label={WORDS.keep} />
      </ActionSheetPanel>
    </ActionSheet>
  )
}

function OpenedCommand() {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpenPress() {
    setIsOpen(true)
  }

  return (
    <>
      <Button label={WORDS.open} onPress={handleOpenPress} />
      <CommandDialog
        description={WORDS.detail}
        open={isOpen}
        title={WORDS.title}
        onOpenChange={setIsOpen}
      >
        <CommandInput placeholder={WORDS.cancel} />
        <CommandList>
          <CommandItem value={WORDS.cancel} onPress={chooseAnswer}>
            {WORDS.cancel}
          </CommandItem>
        </CommandList>
      </CommandDialog>
    </>
  )
}

function OpenedAlertDialog() {
  return (
    <AlertDialog>
      <AlertDialogTrigger>
        <Text>{WORDS.open}</Text>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>{WORDS.title}</AlertDialogTitle>
        <AlertDialogDescription>{WORDS.detail}</AlertDialogDescription>
        <AlertDialogCancel>{WORDS.keep}</AlertDialogCancel>
        <AlertDialogAction onPress={chooseAnswer}>
          {WORDS.cancel}
        </AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function OpenedPopover() {
  return (
    <Popover>
      <PopoverTrigger>
        <Text>{WORDS.open}</Text>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>{WORDS.title}</PopoverTitle>
        <Button label={WORDS.cancel} onPress={chooseAnswer} />
      </PopoverContent>
    </Popover>
  )
}

function OpenedPopoverWithoutTitle() {
  return (
    <Popover>
      <PopoverTrigger>
        <Text>{WORDS.open}</Text>
      </PopoverTrigger>
      <PopoverContent>
        <Button label={WORDS.cancel} onPress={chooseAnswer} />
      </PopoverContent>
    </Popover>
  )
}

function OpenedHint() {
  const [isOpen, setIsOpen] = useState(false)

  function handleOpenPress() {
    setIsOpen(true)
  }

  return (
    <Hint message={WORDS.hint} open={isOpen} onOpenChange={setIsOpen}>
      <Button label={WORDS.open} onPress={handleOpenPress} />
    </Hint>
  )
}

const meta = {
  title: 'Window focus',
  component: OpenedDialog,
} satisfies Meta<typeof OpenedDialog>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openWithEnter({ canvas, userEvent }: PlayStep) {
  chooseAnswer.mockClear()
  canvas.getByRole('button', { name: WORDS.open }).focus()
  await userEvent.keyboard('{Enter}')
}

// The keyboard only ever stops at something that has a name.
async function expectNoUnnamedStops(dialog: HTMLElement) {
  for (const stop of dialog.querySelectorAll<HTMLElement>('[tabindex="0"]')) {
    await expect(stop).toHaveAccessibleName()
  }
}

async function expectOpenAfterEnter(step: PlayStep, name: string) {
  await openWithEnter(step)

  const dialog = await screen.findByRole('dialog', { name })

  await expect(dialog).toContainElement(focusedElement())
  await expectNoUnnamedStops(dialog)
  await step.userEvent.keyboard('{Enter}')

  await waitForClosing()
  await expect(screen.getByRole('dialog', { name })).toBeVisible()
}

// Longer than any window takes to close.
function waitForClosing() {
  return new Promise(function wait(resolve) {
    setTimeout(resolve, 400)
  })
}

function focusedElement() {
  const focused = document.activeElement

  if (focused instanceof HTMLElement) {
    return focused
  }

  return null
}

async function startOnTheWindow(step: PlayStep) {
  await expectOpenAfterEnter(step, WORDS.title)
  await expect(chooseAnswer).not.toHaveBeenCalled()
}

async function startOnTheFirstButton(step: PlayStep) {
  await expectOpenAfterEnter(step, WORDS.title)
  await expect(chooseAnswer).toHaveBeenCalledOnce()
}

async function takeTheNameOfTheButton(step: PlayStep) {
  await expectOpenAfterEnter(step, WORDS.open)
}

async function startInTheSearchField(step: PlayStep) {
  await openWithEnter(step)
  await expect(await screen.findByRole('textbox')).toHaveFocus()
  await step.userEvent.keyboard('{Escape}')
  await waitFor(async function expectClosed() {
    await expect(screen.queryByRole('dialog')).toBeNull()
  })

  await expectOpenAfterEnter(step, WORDS.title)
}

async function askWithTheMessage(step: PlayStep) {
  await openWithEnter(step)

  const question = await screen.findByRole('alertdialog', { name: WORDS.title })

  await expect(question).toHaveFocus()
  await expect(question).toHaveAccessibleDescription(WORDS.detail)

  // One window is heard as one window.
  await waitFor(async function expectNoSecondWindow() {
    await expect(screen.queryByRole('dialog')).toBeNull()
  })

  await step.userEvent.keyboard('{Enter}')
  await waitForClosing()
  await expect(question).toBeVisible()
  await expect(chooseAnswer).not.toHaveBeenCalled()

  await step.userEvent.tab()
  await step.userEvent.keyboard('{Enter}')
  await waitFor(async function expectAnswered() {
    await expect(screen.queryByRole('alertdialog')).toBeNull()
    await expect(
      step.canvas.getByRole('button', { name: WORDS.open }),
    ).toHaveFocus()
  })
}

export const EnterKeepsADialogOpen: Story = { play: startOnTheWindow }

export const EnterKeepsAnActionSheetOpen: Story = {
  render: OpenedActionSheet,
  play: startOnTheWindow,
}

export const ACommandStartsInItsField: Story = {
  render: OpenedCommand,
  play: startInTheSearchField,
}

export const EnterDoesNotAnswerAnAlertDialog: Story = {
  render: OpenedAlertDialog,
  play: askWithTheMessage,
}

export const EnterKeepsAPopoverOpen: Story = {
  render: OpenedPopover,
  play: startOnTheFirstButton,
}

export const APopoverWithoutTitleIsNamedByItsButton: Story = {
  render: OpenedPopoverWithoutTitle,
  play: takeTheNameOfTheButton,
}

export const EnterKeepsAHintOpen: Story = {
  render: OpenedHint,
  play: function keepTheHint(step) {
    return expectOpenAfterEnter(step, WORDS.hint)
  },
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'
import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
  ActionSheetPanel,
} from 'touchmade/action-sheet'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from 'touchmade/alert-dialog'
import { Button } from 'touchmade/button'
import {
  CommandDialog,
  CommandInput,
  CommandItem,
  CommandList,
} from 'touchmade/command'
import { Dialog } from 'touchmade/dialog'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from 'touchmade/sheet'
import { StepTray } from 'touchmade/step-tray'

const QUESTION = 'Delete the shared folder?'
const LONG_WORDS =
  'Everybody who works in this folder loses the files in it. '.repeat(80)
const KEEP = 'Keep it'
const DELETE = 'Delete'
const CLOSE = 'Close'
const CHOICES = [
  'Share a link',
  'Rename',
  'Move to another folder',
  'Make a copy',
  'Download',
  'Print',
  'Show the changes',
  'Lock',
  'Hide',
  'Report',
]

interface LongWordsProps {
  words: string
  layout: 'stacked' | 'horizontal'
}

function keepOpen() {}

function LongDialog({ words, layout }: LongWordsProps) {
  return (
    <Dialog
      closeLabel={CLOSE}
      description={words}
      layout={layout}
      open
      title={QUESTION}
      onOpenChange={keepOpen}
    >
      <Button label={KEEP} variant="outline" onPress={keepOpen} />
      <Button label={DELETE} variant="destructive" onPress={keepOpen} />
    </Dialog>
  )
}

const meta = {
  title: 'Very long words in a window',
  component: LongDialog,
  args: { words: LONG_WORDS, layout: 'stacked' },
  parameters: {
    layout: 'fullscreen',
    viewport: {
      options: {
        smallPhone: {
          name: 'Small phone',
          styles: { width: '320px', height: '568px' },
        },
        smallPhoneOnItsSide: {
          name: 'Small phone on its side',
          styles: { width: '568px', height: '320px' },
        },
        smallPhoneAboveKeyboard: {
          name: 'Small phone above its keyboard',
          styles: { width: '320px', height: '308px' },
        },
        phone: {
          name: 'Phone',
          styles: { width: '390px', height: '844px' },
        },
        computer: {
          name: 'Computer',
          styles: { width: '1440px', height: '900px' },
        },
      },
    },
  },
  globals: { viewport: { value: 'smallPhone' } },
} satisfies Meta<typeof LongDialog>

export default meta

type Story = StoryObj<typeof meta>

function expectOnScreen(element: Element) {
  const { top, bottom, left, right } = element.getBoundingClientRect()

  expect(top).toBeGreaterThanOrEqual(0)
  expect(left).toBeGreaterThanOrEqual(0)
  expect(bottom).toBeLessThanOrEqual(window.innerHeight)
  expect(right).toBeLessThanOrEqual(window.innerWidth)
}

function expectButtonsOnScreen(names: readonly string[]) {
  for (const name of names) {
    const button = screen.getByRole('button', { name })

    expectOnScreen(button)
  }
}

// The end of the words is read, and the buttons are still where they were.
async function wordsScrollAndButtonsStay(names: readonly string[]) {
  await waitFor(function buttonsAreInPlace() {
    expectButtonsOnScreen(names)
  })

  const [longWords] = screen.getAllByText(LONG_WORDS.trim())

  longWords?.scrollIntoView({ block: 'end' })

  await waitFor(function endIsReadAboveTheButtons() {
    const deleteButton = screen.getByRole('button', { name: DELETE })
    const wordsBottom = longWords?.getBoundingClientRect().bottom ?? 0
    const buttonTop = deleteButton.getBoundingClientRect().top

    expect(wordsBottom).toBeGreaterThan(0)
    expect(wordsBottom).toBeLessThanOrEqual(buttonTop)
    expectButtonsOnScreen(names)
  })
}

async function dialogButtonsStay() {
  await wordsScrollAndButtonsStay([CLOSE, KEEP, DELETE])
}

async function questionButtonsStay() {
  await wordsScrollAndButtonsStay([KEEP, DELETE])
}

export const LongDialogOnASmallPhone: Story = {
  play: dialogButtonsStay,
}

export const LongDialogOnAPhone: Story = {
  globals: { viewport: { value: 'phone' } },
  play: dialogButtonsStay,
}

export const LongDialogOnAComputer: Story = {
  globals: { viewport: { value: 'computer' } },
  play: dialogButtonsStay,
}

export const LongDialogOnAPhoneOnItsSide: Story = {
  globals: { viewport: { value: 'smallPhoneOnItsSide' } },
  play: dialogButtonsStay,
}

export const LongDialogAboveTheKeyboard: Story = {
  globals: { viewport: { value: 'smallPhoneAboveKeyboard' } },
  play: dialogButtonsStay,
}

export const LongDialogWithAPlate: Story = {
  args: { layout: 'horizontal' },
  globals: { viewport: { value: 'smallPhoneOnItsSide' } },
  play: dialogButtonsStay,
}

// A phone draws every text twice as large when its owner asks for that. A
// browser has no such setting, so the page asks for it here.
function drawTextTwiceAsLarge() {
  const largeText = document.createElement('style')

  largeText.textContent =
    '[dir="auto"] { font-size: 28px !important; line-height: 40px !important }'
  document.head.append(largeText)

  return function drawTextAsBefore() {
    largeText.remove()
  }
}

export const LongDialogInLargeWords: Story = {
  beforeEach: drawTextTwiceAsLarge,
  play: dialogButtonsStay,
}

function LongQuestion({ words, layout }: LongWordsProps) {
  return (
    <AlertDialog open>
      <AlertDialogContent layout={layout}>
        <AlertDialogHeader>
          <AlertDialogTitle>{QUESTION}</AlertDialogTitle>
          <AlertDialogDescription>{words}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{KEEP}</AlertDialogCancel>
          <AlertDialogAction variant="destructive">{DELETE}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function LongQuestionWithoutHeader({ words }: LongWordsProps) {
  return (
    <AlertDialog open>
      <AlertDialogContent>
        <AlertDialogTitle>{QUESTION}</AlertDialogTitle>
        <AlertDialogDescription>{words}</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>{KEEP}</AlertDialogCancel>
          <AlertDialogAction variant="destructive">{DELETE}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export const LongAlertDialogOnASmallPhone: Story = {
  render: LongQuestion,
  play: questionButtonsStay,
}

export const LongAlertDialogOnAPhoneOnItsSide: Story = {
  render: LongQuestion,
  globals: { viewport: { value: 'smallPhoneOnItsSide' } },
  play: questionButtonsStay,
}

export const LongAlertDialogAboveTheKeyboard: Story = {
  render: LongQuestion,
  globals: { viewport: { value: 'smallPhoneAboveKeyboard' } },
  play: questionButtonsStay,
}

export const LongAlertDialogWithAPlate: Story = {
  args: { layout: 'horizontal' },
  render: LongQuestion,
  globals: { viewport: { value: 'smallPhoneOnItsSide' } },
  play: questionButtonsStay,
}

export const LongAlertDialogInLargeWords: Story = {
  beforeEach: drawTextTwiceAsLarge,
  render: LongQuestion,
  play: questionButtonsStay,
}

export const LongAlertDialogWithoutAHeader: Story = {
  render: LongQuestionWithoutHeader,
  play: questionButtonsStay,
}

interface LongSheetProps extends LongWordsProps {
  side: 'top' | 'right' | 'bottom'
}

function LongSheet({ words, side }: LongSheetProps) {
  return (
    <Sheet defaultOpen>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>{QUESTION}</SheetTitle>
          <SheetDescription>{words}</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <Button label={KEEP} variant="outline" onPress={keepOpen} />
          <Button label={DELETE} variant="destructive" onPress={keepOpen} />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function LongBottomSheet(settings: LongWordsProps) {
  return <LongSheet {...settings} side="bottom" />
}

function LongTopSheet(settings: LongWordsProps) {
  return <LongSheet {...settings} side="top" />
}

function LongSideSheet(settings: LongWordsProps) {
  return <LongSheet {...settings} side="right" />
}

export const LongBottomSheetOnASmallPhone: Story = {
  render: LongBottomSheet,
  play: dialogButtonsStay,
}

export const LongBottomSheetOnAPhoneOnItsSide: Story = {
  render: LongBottomSheet,
  globals: { viewport: { value: 'smallPhoneOnItsSide' } },
  play: dialogButtonsStay,
}

export const LongTopSheetOnASmallPhone: Story = {
  render: LongTopSheet,
  play: dialogButtonsStay,
}

export const LongSideSheetOnASmallPhone: Story = {
  render: LongSideSheet,
  play: dialogButtonsStay,
}

function LongActionSheet({ words }: LongWordsProps) {
  return (
    <ActionSheet open>
      <ActionSheetPanel>
        <ActionSheetGroup description={words} title={QUESTION}>
          <ActionSheetChoice label={KEEP} />
          <ActionSheetChoice label={DELETE} variant="destructive" />
        </ActionSheetGroup>
        <ActionSheetCancel label={CLOSE} />
      </ActionSheetPanel>
    </ActionSheet>
  )
}

function ActionSheetWithManyChoices() {
  return (
    <ActionSheet open>
      <ActionSheetPanel>
        <ActionSheetGroup title={QUESTION}>
          {CHOICES.map(function showChoice(choice) {
            return <ActionSheetChoice key={choice} label={choice} />
          })}
        </ActionSheetGroup>
        <ActionSheetCancel label={CLOSE} />
      </ActionSheetPanel>
    </ActionSheet>
  )
}

async function everyChoiceIsReached() {
  const cancel = await screen.findByRole('button', { name: CLOSE })

  await waitFor(function cancelIsInPlace() {
    expectOnScreen(cancel)
  })

  for (const choice of CHOICES) {
    const choiceButton = screen.getByRole('button', { name: choice })

    choiceButton.scrollIntoView({ block: 'nearest' })

    await waitFor(function choiceIsAboveCancel() {
      expectOnScreen(choiceButton)
      expectOnScreen(cancel)
      expect(choiceButton.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        cancel.getBoundingClientRect().top,
      )
    })
  }
}

async function cancelStays() {
  await screen.findByRole('button', { name: CLOSE })

  await waitFor(function cancelIsInPlace() {
    expectButtonsOnScreen([CLOSE])
  })

  const title = screen.getByRole('heading', { name: QUESTION })

  title.scrollIntoView({ block: 'nearest' })

  await waitFor(function startIsReadToo() {
    expectOnScreen(title)
    expectButtonsOnScreen([CLOSE])
  })
}

export const LongActionSheetOnASmallPhone: Story = {
  render: LongActionSheet,
  play: cancelStays,
}

export const ManyChoicesOnAPhoneOnItsSide: Story = {
  render: ActionSheetWithManyChoices,
  globals: { viewport: { value: 'smallPhoneOnItsSide' } },
  play: everyChoiceIsReached,
}

function CommandsInAWindow() {
  return (
    <CommandDialog
      description="Find a file or something to do."
      open
      title={QUESTION}
      onOpenChange={keepOpen}
    >
      <CommandInput placeholder="Search" />
      <CommandList>
        {CHOICES.map(function showCommand(choice) {
          return (
            <CommandItem key={choice} value={choice}>
              {choice}
            </CommandItem>
          )
        })}
      </CommandList>
    </CommandDialog>
  )
}

async function everyCommandIsReached() {
  const close = await screen.findByRole('button', { name: CLOSE })

  for (const choice of CHOICES) {
    const command = screen.getByText(choice)

    command.scrollIntoView({ block: 'nearest' })

    await waitFor(function commandAndCloseAreSeen() {
      expectOnScreen(command)
      expectOnScreen(close)
      expectOnScreen(screen.getByPlaceholderText('Search'))
    })
  }
}

export const CommandsOnAPhoneOnItsSide: Story = {
  render: CommandsInAWindow,
  globals: { viewport: { value: 'smallPhoneOnItsSide' } },
  play: everyCommandIsReached,
}

export const LongDialogWithAPlateOnAPhone: Story = {
  args: { layout: 'horizontal' },
  globals: { viewport: { value: 'phone' } },
  play: dialogButtonsStay,
}

export const LongBottomSheetAboveTheKeyboard: Story = {
  render: LongBottomSheet,
  globals: { viewport: { value: 'smallPhoneAboveKeyboard' } },
  play: dialogButtonsStay,
}

export const LongBottomSheetInLargeWords: Story = {
  beforeEach: drawTextTwiceAsLarge,
  render: LongBottomSheet,
  play: dialogButtonsStay,
}

export const ManyChoicesAboveTheKeyboard: Story = {
  render: ActionSheetWithManyChoices,
  globals: { viewport: { value: 'smallPhoneAboveKeyboard' } },
  play: everyChoiceIsReached,
}

export const ManyChoicesInLargeWords: Story = {
  beforeEach: drawTextTwiceAsLarge,
  render: ActionSheetWithManyChoices,
  play: everyChoiceIsReached,
}

export const CommandsAboveTheKeyboard: Story = {
  render: CommandsInAWindow,
  globals: { viewport: { value: 'smallPhoneAboveKeyboard' } },
  play: everyCommandIsReached,
}

export const CommandsInLargeWords: Story = {
  beforeEach: drawTextTwiceAsLarge,
  render: CommandsInAWindow,
  play: everyCommandIsReached,
}

function LongTray({ words }: LongWordsProps) {
  return (
    <StepTray
      closeLabel={CLOSE}
      defaultOpen
      steps={[
        {
          id: 'delete',
          title: QUESTION,
          description: words,
          buttonLabel: DELETE,
        },
      ]}
    />
  )
}

async function trayButtonsStay() {
  await wordsScrollAndButtonsStay([CLOSE, DELETE])
}

export const LongTrayOnASmallPhone: Story = {
  render: LongTray,
  play: trayButtonsStay,
}

export const LongTrayOnAPhoneOnItsSide: Story = {
  render: LongTray,
  globals: { viewport: { value: 'smallPhoneOnItsSide' } },
  play: trayButtonsStay,
}

export const LongTrayAboveTheKeyboard: Story = {
  render: LongTray,
  globals: { viewport: { value: 'smallPhoneAboveKeyboard' } },
  play: trayButtonsStay,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Dimensions,
  Keyboard,
  type KeyboardEvent,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import {
  expect,
  fireEvent,
  screen,
  spyOn,
  waitFor,
  within,
} from 'storybook/test'
import { Button } from 'touchmade/button'
import { Dialog } from 'touchmade/dialog'
import { ExpandingCard } from 'touchmade/expanding-card'
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from 'touchmade/menubar'
import { Popover, PopoverContent, PopoverTrigger } from 'touchmade/popover'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from 'touchmade/sheet'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarProvider,
  useSidebar,
} from 'touchmade/sidebar'
import { Toaster, toast } from 'touchmade/toast'

import copy from '@/components/overlays/dialog/words.json'

const STATUS_BAR = 40
const GESTURE_BAR = 48
const KEYBOARD = 300

const styles = StyleSheet.create({
  // Without padding its words show where the panel starts.
  note: {
    padding: 0,
  },
})

interface SheetOnAndroidProps {
  side: 'top' | 'right' | 'bottom' | 'left'
  hasFooter: boolean
}

function saveNote() {
  toast.success('Saved', { id: 'saved', duration: null })
}

function SheetOnAndroid({ side, hasFooter }: SheetOnAndroidProps) {
  return (
    <Sheet defaultOpen>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>{copy.cardTitle}</SheetTitle>
        </SheetHeader>
        <SheetBody>
          <Text>{copy.message}</Text>
          <Button entrance="none" label={copy.save} onPress={saveNote} />
        </SheetBody>
        {hasFooter && (
          <SheetFooter>
            <Button entrance="none" label={copy.cancel} onPress={saveNote} />
          </SheetFooter>
        )}
        <Toaster />
      </SheetContent>
    </Sheet>
  )
}

const meta = {
  title: 'Sheet and dialog on an Android phone',
  component: SheetOnAndroid,
  args: { side: 'bottom', hasFooter: true },
  parameters: { layout: 'fullscreen' },
  // The browser plays an Android phone whose modal reaches under both bars.
  beforeEach() {
    const screenSize = Dimensions.get('window')
    const windowSize = {
      ...screenSize,
      height: screenSize.height - STATUS_BAR - GESTURE_BAR,
    }
    const browser = Platform.OS

    Platform.OS = 'android'
    StatusBar.currentHeight = STATUS_BAR
    spyOn(Dimensions, 'get').mockImplementation(function readSize(place) {
      if (place == 'screen') {
        return screenSize
      }

      return windowSize
    })

    return function putBrowserBack() {
      toast.dismiss()
      Platform.OS = browser
      StatusBar.currentHeight = undefined
    }
  },
} satisfies Meta<typeof SheetOnAndroid>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readPlace(name: string) {
  const [button] = screen.getAllByRole('button', { name })

  if (button == null) {
    throw new Error(`Expected a button named ${name}`)
  }

  return button.getBoundingClientRect()
}

async function footerStandsAboveTheGestureBar() {
  await screen.findByRole('dialog')

  await waitFor(function hasArrived() {
    expect(readPlace(copy.cancel).bottom).toBeLessThanOrEqual(
      window.innerHeight - GESTURE_BAR,
    )
    expect(readPlace(copy.cancel).bottom).toBeGreaterThan(
      window.innerHeight - GESTURE_BAR - 60,
    )
  })
}

async function titleStandsBelowTheClock() {
  const sheet = within(await screen.findByRole('dialog'))
  const title = sheet.getByRole('heading')

  await waitFor(function hasArrived() {
    const titleTop = title.getBoundingClientRect().top

    expect(titleTop).toBeGreaterThanOrEqual(STATUS_BAR)
    expect(titleTop).toBeLessThan(STATUS_BAR + 60)
  })
}

async function sideStaysClearOfBothBars() {
  await titleStandsBelowTheClock()
  await footerStandsAboveTheGestureBar()
}

async function toastStandsAboveTheGestureBar({ userEvent }: PlayStep) {
  const modal = within(await screen.findByRole('dialog'))
  const saveButton = modal.getByRole('button', { name: copy.save })

  await waitFor(function hasArrived() {
    expect(saveButton).toBeVisible()
  })
  await userEvent.click(saveButton)

  await waitFor(function isClear() {
    const toastPlace = modal.getByRole('alert').getBoundingClientRect()

    expect(toastPlace.top).toBeGreaterThan(
      window.innerHeight - GESTURE_BAR - 100,
    )
    expect(toastPlace.bottom).toBeLessThanOrEqual(
      window.innerHeight - GESTURE_BAR,
    )
  })
}

async function footerStandsAboveTheKeyboard() {
  await screen.findByRole('dialog')

  await waitFor(function hasArrived() {
    const { bottom } = readPlace(copy.cancel)

    expect(bottom).toBeLessThanOrEqual(window.innerHeight - KEYBOARD)
    expect(bottom).toBeGreaterThan(window.innerHeight - KEYBOARD - 60)
  })
}

function findNoField() {
  return null
}

function showKeyboard() {
  const keyboardComes: KeyboardEvent = {
    duration: 0,
    easing: 'keyboard',
    endCoordinates: {
      screenX: 0,
      screenY: Dimensions.get('screen').height - KEYBOARD,
      width: 0,
      height: KEYBOARD,
    },
  }

  // A phone tells which field is focused, a browser has no such function.
  Object.assign(TextInput.State, { currentlyFocusedInput: findNoField })

  spyOn(Keyboard, 'addListener').mockImplementation(
    function showKeyboardAtOnce(eventName, answer) {
      if (eventName == 'keyboardDidShow') {
        answer(keyboardComes)
      }

      return { remove() {} }
    },
  )
}

export const BottomSheetFooter: Story = {
  play: footerStandsAboveTheGestureBar,
}

export const LeftSheet: Story = {
  args: { side: 'left' },
  play: sideStaysClearOfBothBars,
}

export const RightSheet: Story = {
  args: { side: 'right' },
  play: sideStaysClearOfBothBars,
}

export const TopSheet: Story = {
  args: { side: 'top' },
  play: titleStandsBelowTheClock,
}

export const ToastInASheetWithoutFooter: Story = {
  args: { hasFooter: false },
  play: toastStandsAboveTheGestureBar,
}

export const BottomSheetAboveTheKeyboard: Story = {
  beforeEach: showKeyboard,
  play: footerStandsAboveTheKeyboard,
}

export const SideSheetAboveTheKeyboard: Story = {
  args: { side: 'right' },
  beforeEach: showKeyboard,
  play: footerStandsAboveTheKeyboard,
}

function OpenThePages() {
  const { openMobile, setOpenMobile } = useSidebar()

  return (
    <Button
      disabled={openMobile}
      entrance="none"
      label={copy.save}
      onPress={function openThePages() {
        setOpenMobile(true)
      }}
    />
  )
}

function SidebarOnAndroid() {
  return (
    <SidebarProvider>
      <Sidebar entrance="none">
        <SidebarContent>
          <Text>{copy.message}</Text>
        </SidebarContent>
        <SidebarFooter>
          <Button entrance="none" label={copy.cancel} onPress={saveNote} />
        </SidebarFooter>
      </Sidebar>
      <OpenThePages />
    </SidebarProvider>
  )
}

async function sidebarFooterStandsAboveTheKeyboard({
  canvas,
  userEvent,
}: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.save }))
  await footerStandsAboveTheKeyboard()
}

export const SidebarAboveTheKeyboard: Story = {
  // 320 wide.
  globals: { viewport: { value: 'mobile1' } },
  beforeEach: showKeyboard,
  render: SidebarOnAndroid,
  play: sidebarFooterStandsAboveTheKeyboard,
}

function DialogOnAndroid() {
  return (
    <Dialog
      closeLabel={copy.close}
      open
      description={copy.message}
      title={copy.cardTitle}
      onOpenChange={saveNote}
    >
      <Button label={copy.save} onPress={saveNote} />
      <Toaster />
    </Dialog>
  )
}

export const ToastFromADialog: Story = {
  render: DialogOnAndroid,
  play: toastStandsAboveTheGestureBar,
}

function NoteBesideButton() {
  return (
    <Popover entrance="none">
      <PopoverTrigger label={copy.save}>
        <Text>{copy.save}</Text>
      </PopoverTrigger>
      <PopoverContent style={styles.note}>
        <Text testID="note">{copy.message}</Text>
      </PopoverContent>
    </Popover>
  )
}

function PanelInADialog() {
  return (
    <Dialog
      closeLabel={copy.close}
      open
      description={copy.message}
      title={copy.cardTitle}
      onOpenChange={saveNote}
    >
      <NoteBesideButton />
    </Dialog>
  )
}

function PanelInASheet() {
  return (
    <Sheet defaultOpen>
      <SheetContent side="right">
        <SheetTitle>{copy.cardTitle}</SheetTitle>
        <NoteBesideButton />
      </SheetContent>
    </Sheet>
  )
}

// On a phone the window of the panel starts below the clock, and the window of
// its button above it. A browser starts both at the top, so here the panel has
// to stand one clock higher than right under its button.
async function panelIsPlacedBelowTheClock({ userEvent }: PlayStep) {
  const trigger = await screen.findByRole('button', { name: copy.save })

  await waitFor(function hasArrived() {
    expect(trigger).toBeVisible()
  })
  await userEvent.click(trigger)

  await waitFor(function standsOneClockHigher() {
    const noteTop = screen.getByTestId('note').getBoundingClientRect().top
    const buttonBottom = trigger.getBoundingClientRect().bottom
    const roomBetween = noteTop - buttonBottom + STATUS_BAR

    expect(roomBetween).toBeGreaterThan(0)
    expect(roomBetween).toBeLessThan(12)
  })
}

function findNoKeyboard() {}

// A phone tells where its keyboard is, a browser has no such function.
function closeKeyboard() {
  Object.assign(Keyboard, { metrics: findNoKeyboard })
}

export const PanelFromADialog: Story = {
  beforeEach: closeKeyboard,
  render: PanelInADialog,
  play: panelIsPlacedBelowTheClock,
}

export const PanelFromASheet: Story = {
  beforeEach: closeKeyboard,
  render: PanelInASheet,
  play: panelIsPlacedBelowTheClock,
}

function PanelInAnOpenedCard() {
  return (
    <ExpandingCard defaultOpen picture={<View />} title={copy.cardTitle}>
      <NoteBesideButton />
    </ExpandingCard>
  )
}

export const PanelFromAnOpenedCard: Story = {
  beforeEach: closeKeyboard,
  render: PanelInAnOpenedCard,
  play: panelIsPlacedBelowTheClock,
}

const MENUS = [
  { word: 'File', row: 'New file' },
  { word: 'Edit', row: 'Undo typing' },
]

function MenubarInADialog() {
  return (
    <Dialog
      closeLabel={copy.close}
      open
      description={copy.message}
      title={copy.cardTitle}
      onOpenChange={saveNote}
    >
      <Menubar entrance="none">
        {MENUS.map(function showMenu({ word, row }) {
          return (
            <MenubarMenu key={word}>
              <MenubarTrigger>{word}</MenubarTrigger>
              <MenubarContent>
                <MenubarItem>{row}</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          )
        })}
      </Menubar>
    </Dialog>
  )
}

// The window of the open menu starts below the clock, so a phone tells the
// place of the press one clock higher than a browser does.
function pressAsOnAPhone(word: string) {
  const { left, top, width, height } = screen
    .getByText(word)
    .getBoundingClientRect()
  const clientX = left + width / 2
  const clientY = top + height / 2 - STATUS_BAR
  const pressed = document.elementFromPoint(clientX, clientY)

  if (pressed == null) {
    throw new Error(`Nothing takes a press on ${word}`)
  }

  fireEvent.click(pressed, { clientX, clientY })
}

async function nextWordOpensItsMenu({ userEvent }: PlayStep) {
  await userEvent.click(await screen.findByText('File'))
  await screen.findByText('New file')
  pressAsOnAPhone('Edit')
  await expect(await screen.findByText('Undo typing')).toBeInTheDocument()
  await expect(screen.queryByText('New file')).toBeNull()
}

export const NextMenuInADialog: Story = {
  beforeEach: closeKeyboard,
  render: MenubarInADialog,
  play: nextWordOpensItsMenu,
}

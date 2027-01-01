import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import { expect, fireEvent, screen, waitFor, within } from 'storybook/test'
import { Button } from 'touchmade/button'
import { Dialog } from 'touchmade/dialog'
import { DirectionProvider } from 'touchmade/direction'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from 'touchmade/sheet'
import { Toaster, toast } from 'touchmade/toast'

import copy from '@/copy/sheet.json'
import { SheetExamples } from '@/examples/overlays/sheet-examples'
import { SheetShowcase } from '@/examples/overlays/sheet-showcase'
import { dragSlowly } from '@/stories/steps/drag'
import { wait } from '@/stories/steps/wait'

const LOWEST_PERCENT = '40'
const HIGHEST_PERCENT = '90'
const LOW_STOPS = [0.4, 0.9]

// Longer than the moment in which a release still counts as a flick.
const PAUSE_MILLISECONDS = 160

const meta = {
  title: 'Sheet',
  component: SheetShowcase,
} satisfies Meta<typeof SheetShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function SheetThatStaysLow() {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent stop={0.4} stops={LOW_STOPS}>
        <SheetHeader>
          <SheetTitle>{copy.topTitle}</SheetTitle>
        </SheetHeader>
        <Text>{copy.topLine}</Text>
      </SheetContent>
    </Sheet>
  )
}

function SheetFromTheStart() {
  return (
    <DirectionProvider direction="rtl">
      <Sheet defaultOpen>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>{copy.leftTitle}</SheetTitle>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    </DirectionProvider>
  )
}

const SAVED_MESSAGE = 'Order updated'

function SheetWithToaster() {
  const [isOpen, setIsOpen] = useState(true)

  function closeSheet() {
    setIsOpen(false)
  }

  function showSavedToast() {
    toast.success(SAVED_MESSAGE)
  }

  return (
    <>
      <Toaster />

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent showCloseButton={false} side="right">
          <SheetHeader>
            <SheetTitle>{copy.drink}</SheetTitle>
          </SheetHeader>
          <Button entrance="none" label="Save" onPress={showSavedToast} />
          <Button entrance="none" label="Done" onPress={closeSheet} />
          <Toaster />
        </SheetContent>
      </Sheet>
    </>
  )
}

const DIALOG_WORDS = {
  title: 'Send the order?',
  description: 'The kitchen starts at once.',
  close: 'Back',
}

function AppWithOneToaster() {
  const [isOpen, setIsOpen] = useState(false)
  const [isAsking, setIsAsking] = useState(false)

  function openSheet() {
    setIsOpen(true)
  }

  function closeSheet() {
    setIsOpen(false)
  }

  function saveOrder() {
    toast.success(SAVED_MESSAGE, { id: 'saved', duration: null })
  }

  function saveAndClose() {
    saveOrder()
    closeSheet()
  }

  function askFirst() {
    setIsAsking(true)
  }

  return (
    <>
      <Toaster />
      <Button label="Open" onPress={openSheet} />

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent showCloseButton={false}>
          <SheetHeader>
            <SheetTitle>{copy.drink}</SheetTitle>
          </SheetHeader>

          <Dialog
            closeLabel={DIALOG_WORDS.close}
            description={DIALOG_WORDS.description}
            open={isAsking}
            title={DIALOG_WORDS.title}
            onOpenChange={setIsAsking}
          >
            <Button label="Send" onPress={saveOrder} />
          </Dialog>

          <SheetFooter>
            <Button label="Save" onPress={saveOrder} />
            <Button label="Save and close" onPress={saveAndClose} />
            <Button label="Ask first" onPress={askFirst} />
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  )
}

const HIGH_STATUS_BAR = 200

function AppWithToastsAtTheTop() {
  return (
    <>
      <Toaster position="top-center" topInset={HIGH_STATUS_BAR} />

      <Sheet defaultOpen>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{copy.drink}</SheetTitle>
          </SheetHeader>
          <Button
            label="Save"
            onPress={function saveOrder() {
              toast.success(SAVED_MESSAGE)
            }}
          />
        </SheetContent>
      </Sheet>
    </>
  )
}

async function leavesOutTheStatusBar({ userEvent }: PlayStep) {
  const sheet = await screen.findByRole('dialog')

  await wait(PAUSE_MILLISECONDS * 3)
  await userEvent.click(within(sheet).getByRole('button', { name: 'Save' }))

  const shownToast = await within(sheet).findByRole('alert')

  await waitFor(async function standsWholeInTheSheet() {
    await expect(shownToast).toBeVisible()
    await expect(shownToast.getBoundingClientRect().bottom).toBeLessThan(
      window.innerHeight,
    )
  })

  toast.dismiss()
}

function readSheetTop(): number {
  return screen.getByRole('slider').getBoundingClientRect().top
}

async function expectRestingPercent(percent: string) {
  await waitFor(async function restAtStop() {
    await expect(screen.getByRole('slider')).toHaveAttribute(
      'aria-valuenow',
      percent,
    )
    await expect(readSheetTop()).toBeCloseTo(
      window.innerHeight * (1 - Number(percent) / 100),
      -1,
    )
  })
}

async function expectClosedSheet() {
  await waitFor(async function hideSheet() {
    await expect(screen.queryByRole('dialog')).toBeNull()
  })
}

async function openCafes({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcase.trigger }),
  )
  await expectRestingPercent(LOWEST_PERCENT)
}

async function openByTrigger({ canvas, userEvent }: PlayStep, name: string) {
  await userEvent.click(canvas.getByRole('button', { name }))

  await waitFor(async function hasSlidIn() {
    const sheet = screen.getByRole('dialog')

    await expect(within(sheet).getByRole('heading')).toBeVisible()
  })

  // The drawing follows the finger only once the sheet has arrived.
  await wait(PAUSE_MILLISECONDS * 3)
}

async function dragHandle(draggedDown: number) {
  const handle = screen.getByRole('slider')
  const startY = readSheetTop()
  const endY = startY + draggedDown

  await fireEvent.mouseDown(handle, { buttons: 1, clientY: startY })
  await fireEvent.mouseMove(handle, { buttons: 1, clientY: endY })
  await wait(PAUSE_MILLISECONDS)
}

async function bookFromTheSheet(step: PlayStep) {
  const { canvas, userEvent } = step

  await openCafes(step)
  await userEvent.click(screen.getByText('Mesa Comum'))
  await userEvent.click(
    screen.getByRole('button', { name: copy.showcase.book }),
  )
  await expectClosedSheet()

  await expect(canvas.getByText('Mesa Comum')).toBeVisible()
  await expect(canvas.getByText(copy.showcase.booked)).toBeVisible()
}

async function dragBetweenStops(step: PlayStep) {
  await openCafes(step)

  const startTop = readSheetTop()

  await dragHandle(window.innerHeight * -0.35)
  await expect(readSheetTop()).toBeLessThan(startTop - 100)
  await fireEvent.mouseUp(screen.getByRole('slider'))
  await expectRestingPercent(HIGHEST_PERCENT)

  await expect(
    screen.getByRole('button', { name: copy.showcase.book }),
  ).toBeVisible()
}

async function dragDownToClose(step: PlayStep) {
  await openCafes(step)
  await dragHandle(window.innerHeight * 0.3)
  await fireEvent.mouseUp(screen.getByRole('slider'))
  await expectClosedSheet()
}

async function moveByKeyboard(step: PlayStep) {
  const { userEvent } = step

  await openCafes(step)
  await expect(screen.getByRole('slider')).toHaveFocus()

  await userEvent.keyboard('{ArrowUp}')
  await expectRestingPercent(HIGHEST_PERCENT)

  await userEvent.keyboard('{ArrowDown}')
  await expectRestingPercent(LOWEST_PERCENT)

  await userEvent.keyboard('{Escape}')
  await expectClosedSheet()
}

async function pressTheHandle(step: PlayStep) {
  const { userEvent } = step

  await openCafes(step)
  await userEvent.click(screen.getByRole('slider'))
  await expectRestingPercent(HIGHEST_PERCENT)

  await userEvent.click(screen.getByRole('slider'))
  await expectRestingPercent(LOWEST_PERCENT)
}

async function goBackToTheStopOfTheApp() {
  await expectRestingPercent(LOWEST_PERCENT)
  await dragHandle(window.innerHeight * -0.4)
  await fireEvent.mouseUp(screen.getByRole('slider'))
  await expectRestingPercent(LOWEST_PERCENT)
}

async function raiseFromTheFooter({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.appTrigger }))
  await userEvent.click(screen.getByRole('button', { name: copy.appRaise }))
  await expectRestingPercent('80')

  await expect(
    screen.getByRole('button', { name: copy.appLower }),
  ).toBeVisible()
}

async function closeByTheCross(step: PlayStep) {
  await openByTrigger(step, copy.rightTrigger)

  await expect(
    screen.getByRole('dialog', { name: copy.filtersTitle }),
  ).toBeVisible()

  await step.userEvent.click(screen.getByRole('button', { name: copy.close }))
  await expectClosedSheet()
}

async function closeByTheDimArea(step: PlayStep) {
  await openByTrigger(step, copy.bottomTrigger)

  const dimArea = document.elementFromPoint(20, 20)

  if (dimArea == null) {
    throw new Error('Expected the dim area above the sheet')
  }

  await step.userEvent.click(dimArea)
  await expectClosedSheet()
}

async function changeAndCloseByTheFooter(step: PlayStep) {
  await openByTrigger(step, copy.bottomTrigger)
  await step.userEvent.click(screen.getByRole('button', { name: copy.more }))
  await step.userEvent.click(
    screen.getByRole('button', { name: `${copy.updateOrder} · $9.00` }),
  )
  await expectClosedSheet()
}

async function closeByAChoice(step: PlayStep) {
  await openByTrigger(step, copy.leftTrigger)
  await step.userEvent.click(screen.getByText('Cookbooks'))
  await expectClosedSheet()
}

function readHeader(title: string) {
  const sheet = screen.getByRole('dialog')
  const header = within(sheet).getByText(title).parentElement

  if (header == null) {
    throw new Error('Expected a header around the title')
  }

  return header
}

async function dragToItsOwnSide(step: PlayStep) {
  await openByTrigger(step, copy.rightTrigger)

  const header = readHeader(copy.filtersTitle)
  const restingLeft = header.getBoundingClientRect().left

  await dragSlowly(header, 40)

  await waitFor(async function isBackInPlace() {
    await expect(header.getBoundingClientRect().left).toBeCloseTo(
      restingLeft,
      0,
    )
  })

  await dragSlowly(header, 260)
  await expectClosedSheet()
}

async function dragMirroredSide() {
  await waitFor(async function hasSlidIn() {
    const sheet = screen.getByRole('dialog', { name: copy.leftTitle })
    const { right } = sheet.getBoundingClientRect()

    await expect(right).toBeCloseTo(window.innerWidth, -1)
  })

  await wait(PAUSE_MILLISECONDS * 3)
  await dragSlowly(readHeader(copy.leftTitle), 260)
  await expectClosedSheet()
}

async function showsToastAboveIt({ userEvent }: PlayStep) {
  await wait(PAUSE_MILLISECONDS * 3)
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))

  const sheet = screen.getByRole('dialog')

  await waitFor(async function isInsideTheSheet() {
    await expect(within(sheet).getByText(SAVED_MESSAGE)).toBeVisible()
  })
  await expect(screen.getAllByText(SAVED_MESSAGE)).toHaveLength(1)

  await userEvent.click(screen.getByRole('button', { name: 'Done' }))
  await expectClosedSheet()
  await expect(screen.getByText(SAVED_MESSAGE)).toBeVisible()

  toast.dismiss()
}

async function openTheSheet({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Open' }))

  const sheet = await screen.findByRole('dialog', { name: copy.drink })

  await wait(PAUSE_MILLISECONDS * 3)

  return within(sheet)
}

async function showsTheToastOfTheApp(step: PlayStep) {
  const sheet = await openTheSheet(step)
  const saveButton = sheet.getByRole('button', { name: 'Save' })

  await step.userEvent.click(saveButton)

  await waitFor(async function standsAboveTheFooter() {
    const shownToast = sheet.getByRole('alert')
    const toastPlace = shownToast.getBoundingClientRect()

    await expect(shownToast).toBeVisible()
    await expect(toastPlace.bottom).toBeLessThan(
      saveButton.getBoundingClientRect().top,
    )
  })
  await expect(screen.getAllByText(SAVED_MESSAGE)).toHaveLength(1)

  toast.dismiss()
}

async function leavesTheToastOnThePage(step: PlayStep) {
  const sheet = await openTheSheet(step)

  await step.userEvent.click(
    sheet.getByRole('button', { name: 'Save and close' }),
  )

  await expectClosedSheet()
  await expect(step.canvas.getByText(SAVED_MESSAGE)).toBeVisible()

  toast.dismiss()
}

async function showsTheToastInTheDialogOnTop(step: PlayStep) {
  const sheet = await openTheSheet(step)

  await step.userEvent.click(sheet.getByRole('button', { name: 'Ask first' }))

  const dialog = within(
    await screen.findByRole('dialog', { name: DIALOG_WORDS.title }),
  )

  await wait(PAUSE_MILLISECONDS * 3)
  await step.userEvent.click(dialog.getByRole('button', { name: 'Send' }))

  await waitFor(async function showInTheDialog() {
    await expect(dialog.getByText(SAVED_MESSAGE)).toBeVisible()
  })

  await step.userEvent.click(
    dialog.getByRole('button', { name: DIALOG_WORDS.close }),
  )

  await waitFor(async function comeBackToTheSheet() {
    await expect(sheet.getByText(SAVED_MESSAGE)).toBeVisible()
  })

  toast.dismiss()
}

const LONG_TITLE = `${copy.topTitle}. `.repeat(12)
const LONG_CHOICE = 'Send the order to the kitchen now'
const OTHER_LONG_CHOICE = 'Keep the order as a draft for later'

function SheetWithLongWords() {
  function sendOrder() {
    toast.success(SAVED_MESSAGE)
  }

  return (
    <Sheet defaultOpen>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{LONG_TITLE}</SheetTitle>
        </SheetHeader>
        <SheetBody>
          <Text>{copy.topLine}</Text>
        </SheetBody>
        <SheetFooter>
          <Button entrance="none" label={LONG_CHOICE} onPress={sendOrder} />
          <Button
            entrance="none"
            label={OTHER_LONG_CHOICE}
            onPress={sendOrder}
          />
        </SheetFooter>
        <Toaster />
      </SheetContent>
    </Sheet>
  )
}

async function readRestingPlaces() {
  const sheet = within(await screen.findByRole('dialog'))
  const sendButton = sheet.getByRole('button', { name: LONG_CHOICE })
  const keepButton = sheet.getByRole('button', { name: OTHER_LONG_CHOICE })

  await wait(PAUSE_MILLISECONDS * 3)

  return {
    sheet,
    sendButton,
    send: sendButton.getBoundingClientRect(),
    keep: keepButton.getBoundingClientRect(),
  }
}

async function keepsLongTitleShort() {
  const { sheet, send } = await readRestingPlaces()
  const title = sheet.getByRole('heading')
  const lineHeight = Number.parseFloat(getComputedStyle(title).lineHeight)

  await expect(title.getBoundingClientRect().height).toBeCloseTo(
    lineHeight * 2,
    0,
  )
  await expect(title).toHaveTextContent(LONG_TITLE.trim())
  await expect(send.bottom).toBeLessThan(window.innerHeight)
}

async function keepsFooterButtonsWhole() {
  await expect(window.innerWidth).toBe(320)

  const { send, keep } = await readRestingPlaces()

  await expect(keep.top).toBeGreaterThan(send.bottom)

  for (const button of [send, keep]) {
    await expect(button.left).toBeGreaterThanOrEqual(0)
    await expect(button.right).toBeLessThanOrEqual(320)
    await expect(button.bottom).toBeLessThanOrEqual(window.innerHeight)
  }
}

async function keepsFooterFreeOfToasts({ userEvent }: PlayStep) {
  const { sheet, sendButton, send } = await readRestingPlaces()

  await userEvent.click(sendButton)

  await waitFor(async function standsAboveTheFooter() {
    const shownToast = sheet.getByRole('alert')

    await expect(shownToast).toBeVisible()
    await expect(shownToast.getBoundingClientRect().bottom).toBeLessThan(
      send.top,
    )
  })

  toast.dismiss()
}

async function dragUpFromTheTop(step: PlayStep) {
  await openByTrigger(step, copy.topTrigger)

  const header = readHeader(copy.topTitle)
  const sheetTop = header.parentElement?.getBoundingClientRect().top

  await expect(sheetTop).toBeCloseTo(0, 0)

  const startY = header.getBoundingClientRect().top + 4
  const end = { buttons: 1, clientY: startY - 120 }

  await fireEvent.mouseDown(header, { buttons: 1, clientY: startY })
  await fireEvent.mouseMove(header, { buttons: 1, clientY: startY - 60 })
  await fireEvent.mouseMove(header, end)
  await wait(PAUSE_MILLISECONDS)
  await fireEvent.mouseUp(header, end)
  await expectClosedSheet()
}

export const TopSheetIsDraggedUp: Story = {
  render: SheetExamples,
  play: dragUpFromTheTop,
}

export const LongTitleTakesTwoLines: Story = {
  render: SheetWithLongWords,
  play: keepsLongTitleShort,
}

export const FooterButtonsStayWholeOnASmallPhone: Story = {
  render: SheetWithLongWords,
  globals: { viewport: { value: 'mobile1' } },
  play: keepsFooterButtonsWhole,
}

export const ToastStandsAboveTheFooter: Story = {
  render: SheetWithLongWords,
  play: keepsFooterFreeOfToasts,
}

export const Book: Story = {
  play: bookFromTheSheet,
}

export const Drag: Story = {
  play: dragBetweenStops,
}

export const DragToClose: Story = {
  play: dragDownToClose,
}

export const Keyboard: Story = {
  play: moveByKeyboard,
}

export const PressHandle: Story = {
  play: pressTheHandle,
}

export const StopKeptByTheApp: Story = {
  render: SheetThatStaysLow,
  play: goBackToTheStopOfTheApp,
}

export const RaisedByAButton: Story = {
  render: SheetExamples,
  play: raiseFromTheFooter,
}

export const RightClosesByTheCross: Story = {
  render: SheetExamples,
  play: closeByTheCross,
}

export const BottomClosesByTheDimArea: Story = {
  render: SheetExamples,
  play: closeByTheDimArea,
}

export const FooterButton: Story = {
  render: SheetExamples,
  play: changeAndCloseByTheFooter,
}

export const LeftClosesByAChoice: Story = {
  render: SheetExamples,
  play: closeByAChoice,
}

export const SideSheetIsDraggedToItsSide: Story = {
  render: SheetExamples,
  play: dragToItsOwnSide,
}

export const LeftIsOnTheRightInHebrew: Story = {
  render: SheetFromTheStart,
  play: dragMirroredSide,
}

export const ToastOfTheAppShowsAboveTheSheet: Story = {
  render: AppWithOneToaster,
  play: showsTheToastOfTheApp,
}

export const ToastAtTheTopLeavesOutTheStatusBar: Story = {
  render: AppWithToastsAtTheTop,
  play: leavesOutTheStatusBar,
}

export const ToastStaysWhenTheSheetCloses: Story = {
  render: AppWithOneToaster,
  play: leavesTheToastOnThePage,
}

export const ToastShowsAboveADialogOnTheSheet: Story = {
  render: AppWithOneToaster,
  play: showsTheToastInTheDialogOnTop,
}

export const ToastShowsAboveTheSheet: Story = {
  render: SheetWithToaster,
  play: showsToastAboveIt,
}

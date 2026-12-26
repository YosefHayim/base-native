import type { Meta, StoryObj } from '@storybook/react-native'
import { BottomSheet } from 'base-native/bottom-sheet'
import { useState } from 'react'
import { Text } from 'react-native'
import { expect, fireEvent, screen, waitFor } from 'storybook/test'

import copy from '@/copy/bottom-sheet.json'
import { BottomSheetPreview } from '@/pages/bottom-sheet-preview'
import { BottomSheetShowcase } from '@/pages/bottom-sheet-showcase'

const LOWEST_PERCENT = '40'
const HIGHEST_PERCENT = '90'

// Longer than the moment in which a release still counts as a flick.
const PAUSE_MILLISECONDS = 160

const meta = {
  title: 'Bottom sheet',
  component: BottomSheetShowcase,
} satisfies Meta<typeof BottomSheetShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function SheetThatStaysLow() {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <BottomSheet
      closeLabel={copy.close}
      open={isOpen}
      stop={0.4}
      title={copy.oneTitle}
      onOpenChange={setIsOpen}
    >
      <Text>{copy.oneLine}</Text>
    </BottomSheet>
  )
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
    await expect(screen.queryByRole('slider')).toBeNull()
  })
}

async function openCafes({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcase.trigger }),
  )
  await expectRestingPercent(LOWEST_PERCENT)
}

function wait(milliseconds: number) {
  return new Promise(function startWaiting(finishWaiting) {
    setTimeout(finishWaiting, milliseconds)
  })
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
  render: BottomSheetPreview,
  play: raiseFromTheFooter,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'

import copy from '@/copy/sticker-peel.json'
import { StickerPeelShowcase } from '@/pages/sticker-peel-showcase'

const meta = {
  title: 'Sticker peel',
  component: StickerPeelShowcase,
} satisfies Meta<typeof StickerPeelShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const { boat, bridge, tram } = copy.stickers

function waitTwoFrames() {
  return new Promise(function afterTwoFrames(resolve) {
    requestAnimationFrame(function afterOneFrame() {
      requestAnimationFrame(resolve)
    })
  })
}

async function dragSticker(sticker: HTMLElement, distanceUp: number) {
  await waitTwoFrames()

  const place = sticker.getBoundingClientRect()
  const clientX = place.left + place.width / 2
  const startY = place.top + place.height / 2
  const endY = startY - distanceUp

  await fireEvent.mouseDown(sticker, { button: 0, clientX, clientY: startY })
  await waitTwoFrames()
  await fireEvent.mouseMove(sticker, { buttons: 1, clientX, clientY: endY })
  await waitTwoFrames()
  await fireEvent.mouseUp(sticker, { clientX, clientY: endY })
}

function writePlaced(label: string, place: string) {
  return `${label}, on the page, ${place}`
}

async function peelAndPress({ canvas }: PlayStep) {
  const sheetBoat = canvas.getByRole('button', { name: boat })

  await dragSticker(sheetBoat, 30)
  await expect(canvas.getByText('1 of 5 stickers used')).toBeVisible()

  await dragSticker(sheetBoat, 220)

  await waitFor(async function expectTwoUsed() {
    await expect(canvas.getByText('2 of 5 stickers used')).toBeVisible()
  })
}

interface FingerSwipe {
  sticker: HTMLElement
  restMilliseconds: number
}

async function swipeUp({ sticker, restMilliseconds }: FingerSwipe) {
  await waitTwoFrames()

  const place = sticker.getBoundingClientRect()
  const pageX = place.left + place.width / 2
  const pageY = place.top + place.height / 2
  const finger = { identifier: 1, target: sticker, pageX }
  const start = new Touch({ ...finger, pageY })
  const end = new Touch({ ...finger, pageY: pageY - 220 })

  await fireEvent.touchStart(sticker, {
    touches: [start],
    changedTouches: [start],
  })
  await new Promise(function rest(resolve) {
    setTimeout(resolve, restMilliseconds)
  })
  await fireEvent.touchMove(sticker, { touches: [end], changedTouches: [end] })
  await fireEvent.touchEnd(sticker, { touches: [], changedTouches: [end] })
}

async function swipeOverOrPickUp({ canvas }: PlayStep) {
  const sticker = canvas.getByRole('button', { name: boat })

  await swipeUp({ sticker, restMilliseconds: 0 })
  await expect(canvas.getByText('1 of 5 stickers used')).toBeVisible()

  await swipeUp({ sticker, restMilliseconds: 250 })
  await waitFor(async function expectTwoUsed() {
    await expect(canvas.getByText('2 of 5 stickers used')).toBeVisible()
  })
}

async function pressBesideTheWords({ canvas, userEvent }: PlayStep) {
  await waitTwoFrames()
  await userEvent.click(canvas.getByRole('button', { name: boat }))
  await userEvent.click(canvas.getByRole('button', { name: tram }))

  await expect(
    canvas.getByRole('button', { name: writePlaced(boat, 'bottom left') }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: writePlaced(tram, 'bottom right') }),
  ).toBeVisible()
}

async function dropBesideThePage({ canvas }: PlayStep) {
  const placedBridge = canvas.getByRole('button', {
    name: writePlaced(bridge, 'top right'),
  })

  await dragSticker(placedBridge, 400)

  await waitFor(async function expectBackOnSheet() {
    await expect(canvas.getByText(copy.showcaseHint)).toBeVisible()
  })
  await expect(canvas.getByRole('button', { name: bridge })).toBeVisible()
}

async function useKeyboard({ canvas, userEvent }: PlayStep) {
  await waitTwoFrames()
  canvas.getByRole('button', { name: tram }).focus()

  await userEvent.keyboard('{Enter}')
  await expect(canvas.getByText('2 of 5 stickers used')).toBeVisible()

  const placedTram = canvas.getByRole('button', {
    name: writePlaced(tram, 'bottom left'),
  })

  await expect(placedTram).toHaveFocus()

  await userEvent.keyboard('{ArrowRight>6/}')
  await expect(placedTram).toHaveAccessibleName(writePlaced(tram, 'bottom'))

  await userEvent.keyboard('{Escape}')
  await expect(canvas.getByText('1 of 5 stickers used')).toBeVisible()
  await expect(canvas.getByRole('button', { name: tram })).toHaveFocus()
}

async function clearThePage({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseClear }),
  )

  await expect(canvas.getByRole('button', { name: bridge })).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: copy.showcaseClear }),
  ).toBeDisabled()
}

export const OnlyAFarPullPutsItOnThePage: Story = {
  play: peelAndPress,
}

export const AQuickSwipeLeavesItOnTheSheet: Story = {
  play: swipeOverOrPickUp,
}

export const APressStaysOffTheWords: Story = {
  play: pressBesideTheWords,
}

export const LetGoBesideThePageItGoesBack: Story = {
  play: dropBesideThePage,
}

export const KeysPutMoveAndTakeOff: Story = {
  play: useKeyboard,
}

export const ClearingBringsThemAllBack: Story = {
  play: clearThePage,
}

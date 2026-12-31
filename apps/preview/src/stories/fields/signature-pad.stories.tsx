import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { SignaturePad } from 'touchmade/signature-pad'

import copy from '@/copy/signature-pad.json'
import { SignaturePadShowcase } from '@/examples/fields/signature-pad-showcase'

const meta = {
  title: 'Signature pad',
  component: SignaturePadShowcase,
} satisfies Meta<typeof SignaturePadShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const EMPTY_PAD = 'Signature, not signed'
const SIGNED_PAD = 'Signature, signed'
const PAGE_STANDS_STILL = 'The page stands still'

async function drawStroke({ canvas, userEvent }: PlayStep) {
  const pad = canvas.getByRole('img', {
    name: function isPad(name) {
      return name == EMPTY_PAD || name == SIGNED_PAD
    },
  })
  const padPlace = pad.getBoundingClientRect()

  function readSpot(across: number, down: number) {
    return {
      clientX: padPlace.left + across,
      clientY: padPlace.top + down,
    }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: pad, coords: readSpot(40, 60) },
    { target: pad, coords: readSpot(90, 30) },
    { target: pad, coords: readSpot(140, 70) },
    { keys: '[/MouseLeft]', target: pad, coords: readSpot(140, 70) },
  ])
}

function ScrollingForm() {
  const [isPageStill, setIsPageStill] = useState(false)

  function stopThePage() {
    setIsPageStill(true)
  }

  function releaseThePage() {
    setIsPageStill(false)
  }

  return (
    <View>
      {isPageStill && <Text>{PAGE_STANDS_STILL}</Text>}
      <SignaturePad
        entrance="none"
        label="Signature"
        onStrokeEnd={releaseThePage}
        onStrokeStart={stopThePage}
      />
    </View>
  )
}

async function holdsThePageDuringAStroke({ canvas, userEvent }: PlayStep) {
  const pad = canvas.getByLabelText(EMPTY_PAD)

  await expect(canvas.queryByText(PAGE_STANDS_STILL)).toBeNull()

  await userEvent.pointer({ keys: '[MouseLeft>]', target: pad })
  await expect(canvas.getByText(PAGE_STANDS_STILL)).toBeVisible()

  await userEvent.pointer({ keys: '[/MouseLeft]', target: pad })
  await expect(canvas.queryByText(PAGE_STANDS_STILL)).toBeNull()
}

async function asksForASignature({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText(copy.showcase.confirm))

  await expect(canvas.getByText(copy.showcase.missing)).toBeVisible()
  await expect(canvas.getByLabelText(EMPTY_PAD)).toBeVisible()
}

async function signsAndConfirms(step: PlayStep) {
  const { canvas, userEvent } = step

  await drawStroke(step)
  await expect(canvas.getByLabelText(SIGNED_PAD)).toBeVisible()
  const signedPlace = canvas.getByLabelText(SIGNED_PAD).getBoundingClientRect()

  await userEvent.click(canvas.getByText(copy.showcase.confirm))

  // The signature stays where it was, and the receipt comes around it.
  const receiptInk = canvas.getByLabelText(copy.showcase.pictureLabel)

  await waitFor(function theInkIsOnTheReceipt() {
    expect(receiptInk).toBeVisible()
    expect(receiptInk).toHaveStyle({ opacity: '1' })
  })
  await expect(receiptInk.getBoundingClientRect()).toEqual(signedPlace)
}

async function goesBackToTheParcel(step: PlayStep) {
  const { canvas, userEvent } = step

  await signsAndConfirms(step)
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcase.again }),
  )

  const confirm = await canvas.findByRole('button', {
    name: copy.showcase.confirm,
  })

  await expect(confirm).toBeVisible()
  await expect(canvas.getByLabelText(SIGNED_PAD)).toBeVisible()
  await expect(canvas.getByRole('button', { name: 'Clear' })).toBeEnabled()
}

async function undoesOneStrokeAndClearsAll(step: PlayStep) {
  const { canvas, userEvent } = step

  await drawStroke(step)
  await drawStroke(step)
  await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
  await expect(canvas.getByLabelText(SIGNED_PAD)).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
  await expect(canvas.getByLabelText(EMPTY_PAD)).toBeVisible()

  await drawStroke(step)
  await drawStroke(step)
  await userEvent.click(canvas.getByRole('button', { name: 'Clear' }))
  await expect(canvas.getByLabelText(EMPTY_PAD)).toBeVisible()
}

export const MissingSignature: Story = {
  play: asksForASignature,
}

export const Signed: Story = {
  play: signsAndConfirms,
}

export const BackToTheParcelKeepsTheSignature: Story = {
  play: goesBackToTheParcel,
}

export const InAScrollingPage: Story = {
  render: ScrollingForm,
  play: holdsThePageDuringAStroke,
}

export const UndoAndClear: Story = {
  play: undoesOneStrokeAndClearsAll,
}

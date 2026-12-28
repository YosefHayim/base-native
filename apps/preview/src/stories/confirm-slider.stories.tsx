import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/confirm-slider.json'
import { ConfirmSliderPreview } from '@/pages/confirm-slider-preview'
import { ConfirmSliderShowcase } from '@/pages/confirm-slider-showcase'

const meta = {
  title: 'Confirm slider',
  component: ConfirmSliderShowcase,
} satisfies Meta<typeof ConfirmSliderShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function payByHoldingEnter({ canvas, userEvent }: PlayStep) {
  const payButton = canvas.getByRole('button', { name: copy.showcase.pay })

  await userEvent.click(payButton)
  payButton.focus()
  await userEvent.keyboard('{Enter}')
  await expect(payButton).toHaveAccessibleName(copy.showcase.pay)

  await userEvent.keyboard('{Enter>}')
  await waitFor(function expectPaid() {
    expect(payButton).toHaveAccessibleName(copy.showcase.paid)
  }, LONG_WAIT)
  await userEvent.keyboard('{/Enter}')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcase.again }),
  )
  await expect(payButton).toHaveAccessibleName(copy.showcase.pay)
}

function showExamples() {
  return <ConfirmSliderPreview />
}

async function deleteAlbum({ canvas, userEvent }: PlayStep) {
  const album = canvas.getByRole('button', { name: copy.albumLabel })

  await userEvent.pointer({ target: album, keys: '[MouseLeft]' })
  await expect(album).toHaveAccessibleName(copy.albumLabel)

  await userEvent.pointer({ target: album, keys: '[MouseLeft>]' })
  await waitFor(function expectDeleted() {
    expect(album).toHaveAccessibleName(copy.albumDone)
  }, LONG_WAIT)
  await userEvent.pointer({ target: album, keys: '[/MouseLeft]' })
}

async function bookOnSecondTry({ canvas, userEvent }: PlayStep) {
  const room = canvas.getByRole('button', { name: copy.errorLabel })

  room.focus()
  await userEvent.keyboard('{Enter>}')
  await canvas.findByText(copy.errorFailed, {}, LONG_WAIT)
  await userEvent.keyboard('{/Enter}')
  await expect(room).toHaveAccessibleName(copy.errorLabel)

  await userEvent.keyboard('{Enter>}')
  await waitFor(function expectBooked() {
    expect(room).toHaveAccessibleName(copy.errorDone)
  }, LONG_WAIT)
  await userEvent.keyboard('{/Enter}')
}

async function confirmWithAScreenReader({ canvas, userEvent }: PlayStep) {
  const album = canvas.getByRole('button', { name: copy.albumLabel })

  await userEvent.pointer([
    { target: album, keys: '[MouseLeft>]' },
    { target: document.body, keys: '[/MouseLeft]' },
  ])
  await expect(album).toHaveAccessibleName(copy.albumLabel)

  // A screen reader presses like this, without a mouse or a finger.
  album.click()

  await waitFor(function expectDeleted() {
    expect(album).toHaveAccessibleName(copy.albumDone)
  })
}

// The bill slides. Holding the track is the way for a hand that cannot drag.
async function payByHoldingTheTrack({ canvas, userEvent }: PlayStep) {
  const payButton = canvas.getByRole('button', { name: copy.showcase.pay })

  await userEvent.pointer({ target: payButton, keys: '[MouseLeft]' })
  await expect(payButton).toHaveAccessibleName(copy.showcase.pay)

  await userEvent.pointer({ target: payButton, keys: '[MouseLeft>]' })
  await waitFor(function expectPaid() {
    expect(payButton).toHaveAccessibleName(copy.showcase.paid)
  }, LONG_WAIT)
  await userEvent.pointer({ target: payButton, keys: '[/MouseLeft]' })
}

const LONG_WAIT = { timeout: 6000 }

export const PayBill: Story = { play: payByHoldingEnter }

export const PayWithoutSliding: Story = { play: payByHoldingTheTrack }

export const HoldToDelete: Story = { render: showExamples, play: deleteAlbum }

export const ScreenReaderAfterLetGo: Story = {
  render: showExamples,
  play: confirmWithAScreenReader,
}

export const BackAfterError: Story = {
  render: showExamples,
  play: bookOnSecondTry,
}

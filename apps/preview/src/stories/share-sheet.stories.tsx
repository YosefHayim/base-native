import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor, within } from 'storybook/test'

import copy from '@/copy/share-sheet.json'
import { ShareSheetShowcase } from '@/pages/share-sheet-showcase'

const meta = {
  title: 'Share sheet',
  component: ShareSheetShowcase,
} satisfies Meta<typeof ShareSheetShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function sendToNoa({ canvas, canvasElement, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.open }))

  const page = within(canvasElement.ownerDocument.body)
  const noa = await page.findByRole('button', { name: copy.noa })

  await userEvent.click(noa)
  await expect(noa).toHaveAccessibleName('Noa, Sending')

  await waitFor(function noaHasIt() {
    expect(noa).toHaveAccessibleName('Noa, Sent')
  })

  await userEvent.click(noa)

  // Long enough for a wrong second send to arrive.
  await new Promise(function waitOneSend(finish) {
    setTimeout(finish, 900)
  })
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(canvas.getByText('Sent to Noa')).toBeInTheDocument()
}

export const SendingToNoa: Story = {
  play: sendToNoa,
}

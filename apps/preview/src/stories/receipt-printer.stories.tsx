import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/receipt-printer.json'
import { ReceiptPrinterShowcase } from '@/pages/receipt-printer-showcase'

const meta = {
  title: 'Receipt printer',
  component: ReceiptPrinterShowcase,
} satisfies Meta<typeof ReceiptPrinterShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function tearAndPrintAgain({ canvas, userEvent }: PlayStep) {
  const tearButton = canvas.getByRole('button', { name: 'Tear off' })

  await userEvent.click(tearButton)

  await expect(canvas.getByText(copy.showcaseSaved)).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Tear off' })).toBeNull()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseAgain }),
  )

  await expect(canvas.getByText(copy.showcaseWaiting)).toBeVisible()
  await expect(canvas.queryByText('Torn off')).toBeNull()
  await expect(canvas.queryByRole('button', { name: 'Tear off' })).toBeNull()

  await waitFor(
    function findTearButtonAgain() {
      return canvas.getByRole('button', { name: 'Tear off' })
    },
    { timeout: 5000 },
  )
}

export const TornAndPrintedAgain: Story = {
  play: tearAndPrintAgain,
}

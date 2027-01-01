import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { LinkPreview } from 'touchmade/link-preview'

import copy from '@/copy/link-preview.json'
import { LinkPreviewShowcase } from '@/examples/chat/link-preview-showcase'

const meta = {
  title: 'Link preview',
  component: LinkPreviewShowcase,
} satisfies Meta<typeof LinkPreviewShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const PAGE_LINK = {
  name: `${copy.peaksTitle}, walkingmadeira.example`,
}

async function waitAndSend({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByRole('link', {
      name: `${copy.loadingLabel}, walkingmadeira.example`,
    }),
  ).toBeInTheDocument()

  const page = await canvas.findByRole('link', PAGE_LINK, { timeout: 4000 })

  await expect(page).toHaveAttribute('href', copy.peaksUrl)

  await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
  await expect(
    canvas.queryByRole('button', { name: copy.removeLabel }),
  ).toBeNull()
  await expect(canvas.getByRole('link', PAGE_LINK)).toBeInTheDocument()
}

async function removeIt({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.removeLabel }))

  await waitFor(function previewIsGone() {
    return expect(canvas.queryByRole('link')).toBeNull()
  })
}

async function leaveItClosed({ canvas }: PlayStep) {
  const link = canvas.getByLabelText('javascript')

  await expect(link).not.toHaveAttribute('href')
}

function showRunningCode() {
  return <LinkPreview url="javascript://evil.example" />
}

export const LoadsAndIsSent: Story = {
  play: waitAndSend,
}

export const Removed: Story = {
  play: removeIt,
}

export const OnlyWebPagesOpen: Story = {
  render: showRunningCode,
  play: leaveItClosed,
}

import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/file-upload.json'
import { FileUploadPreview } from '@/pages/file-upload-preview'

const meta = {
  title: 'File upload',
  component: FileUploadPreview,
} satisfies Meta<typeof FileUploadPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function retryTheFailedFile({ canvas, userEvent }: PlayStep) {
  const retryButton = canvas.getByRole('button', { name: copy.retry })

  await userEvent.click(retryButton)

  await expect(canvas.getByText(copy.complete)).toBeVisible()
}

export const Chosen: Story = {
  play: retryTheFailedFile,
}

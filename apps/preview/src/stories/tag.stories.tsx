import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/tag.json'
import { TagPreview } from '@/pages/tag-preview'

const meta = {
  title: 'Tag',
  component: TagPreview,
} satisfies Meta<typeof TagPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function closeTheFirstTag({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText(copy.design)).toBeVisible()

  const buttons = canvas.getAllByRole('button')
  const closeButton = buttons[0]

  if (closeButton == null) {
    throw new Error('close button missing')
  }

  await userEvent.click(closeButton)

  await waitFor(async function hideTheTag() {
    await expect(canvas.queryByText(copy.design)).toBeNull()
  })

  await expect(canvas.getByText(copy.research)).toBeVisible()
}

export const Default: Story = {
  play: closeTheFirstTag,
}

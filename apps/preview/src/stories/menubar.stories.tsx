import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/menubar.json'
import { MenubarPreview } from '@/pages/menubar-preview'

const meta = {
  title: 'Menubar',
  component: MenubarPreview,
} satisfies Meta<typeof MenubarPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openTheFileMenu({ canvas, userEvent }: PlayStep) {
  const file = canvas.getByRole('button', { name: copy.file })

  await userEvent.click(file)

  await expect(canvas.getByText(copy.newTab)).toBeVisible()

  const bookmarks = canvas.getByRole('checkbox', {
    name: copy.showBookmarks,
  })

  await userEvent.click(bookmarks)

  await expect(bookmarks).not.toBeChecked()
}

export const Bar: Story = {
  play: openTheFileMenu,
}

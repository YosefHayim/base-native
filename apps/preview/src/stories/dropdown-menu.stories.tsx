import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/dropdown-menu.json'
import { DropdownMenuPreview } from '@/pages/dropdown-menu-preview'

const meta = {
  title: 'Dropdown menu',
  component: DropdownMenuPreview,
} satisfies Meta<typeof DropdownMenuPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function openAndPickProfile({ canvas, userEvent }: PlayStep) {
  const trigger = canvas.getByRole('button', { name: copy.trigger })

  await userEvent.click(trigger)

  await waitFor(async function showProfile() {
    const profile = screen.getByRole('menuitem', { name: copy.profile })

    await expect(profile).toBeVisible()
  })

  const profile = screen.getByRole('menuitem', { name: copy.profile })

  await userEvent.click(profile)

  const closedProfile = screen.queryByRole('menuitem', { name: copy.profile })

  await expect(closedProfile).toBeNull()
}

export const Menu: Story = {
  play: openAndPickProfile,
}

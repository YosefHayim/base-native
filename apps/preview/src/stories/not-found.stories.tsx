import type { Meta, StoryObj } from '@storybook/react-native'
import { NotFound } from 'base-native/not-found'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/not-found.json'

const meta = {
  title: 'Missing page',
  component: NotFound,
  args: {
    kind: 'missing',
    code: copy.code,
    message: copy.message,
    homeLabel: copy.home,
    homeNote: copy.homeNote,
    supportLabel: copy.support,
    searchLabel: copy.searchLabel,
    searchPlaceholder: copy.searchPlaceholder,
    searchButtonLabel: copy.searchButton,
  },
} satisfies Meta<typeof NotFound>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressHome({ canvas, userEvent }: PlayStep) {
  const homeButton = canvas.getByRole('button', { name: copy.home })
  const hiddenNote = canvas.queryByText(copy.homeNote)

  await expect(hiddenNote).toBeNull()

  await userEvent.click(homeButton)

  async function showHomeNote() {
    const shownNote = canvas.getByText(copy.homeNote)

    await expect(shownNote).toBeVisible()
  }

  await waitFor(showHomeNote)
}

export const Missing: Story = {
  play: pressHome,
}

export const TwoActions: Story = {
  args: {
    kind: 'twoActions',
  },
}

export const Maintenance: Story = {
  args: {
    kind: 'maintenance',
    message: copy.downMessage,
  },
}

export const Search: Story = {
  args: {
    kind: 'search',
  },
}

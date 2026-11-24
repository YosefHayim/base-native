import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/command.json'
import { CommandPreview } from '@/pages/command-preview'

const meta = {
  title: 'Command',
  component: CommandPreview,
} satisfies Meta<typeof CommandPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function namesCalendar(accessibleName: string) {
  return accessibleName.includes(copy.calendar)
}

async function filterThenRunCalendar({ canvas, userEvent }: PlayStep) {
  const openPalette = canvas.getByRole('button', { name: copy.openLabel })

  await userEvent.click(openPalette)

  await waitFor(async function showTheTitle() {
    await expect(screen.getByText(copy.dialogTitle)).toBeVisible()
  })

  const field = screen.getByRole('textbox')
  const missedWord = 'zzz'

  await userEvent.type(field, missedWord)

  await expect(screen.getByText(copy.emptyLabel)).toBeVisible()

  await userEvent.clear(field)

  const calendar = screen.getByRole('button', { name: namesCalendar })

  await userEvent.click(calendar)

  await expect(canvas.getByText(copy.calendar)).toBeVisible()
}

export const Palette: Story = {
  play: filterThenRunCalendar,
}

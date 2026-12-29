import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/selection-bar.json'
import { SelectionBarShowcase } from '@/examples/buttons/selection-bar-showcase'

const meta = {
  title: 'Selection bar',
  component: SelectionBarShowcase,
} satisfies Meta<typeof SelectionBarShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const FIRST = "Noa Levi, Saturday's hike, 8:30?, Unread"
const STUDIO = 'Clay Studio, Your class on May 14, 2027'
const CLEAR = 'Clear selection'

// Clay Studio and Omar Haddad are selected when the page opens.
async function deleteAndUndo({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('checkbox', { name: FIRST }))
  await expect(canvas.getAllByText('3 selected')[0]).toBeInTheDocument()

  await userEvent.click(canvas.getByRole('button', { name: copy.delete }))
  await expect(canvas.queryByRole('checkbox', { name: FIRST })).toBeNull()
  await expect(canvas.getByText('3 deleted')).toBeVisible()

  await waitFor(function barHasLeft() {
    expect(canvas.queryByRole('button', { name: copy.delete })).toBeNull()
  })

  await userEvent.click(canvas.getByRole('button', { name: copy.undo }))
  await expect(canvas.getByRole('checkbox', { name: FIRST })).toBeVisible()
}

async function clearByButtonAndEscape({ canvas, userEvent }: PlayStep) {
  const message = canvas.getByRole('checkbox', { name: FIRST })

  await userEvent.click(message)
  await userEvent.click(canvas.getByRole('button', { name: CLEAR }))
  await expect(message).not.toBeChecked()

  await userEvent.click(message)
  await userEvent.keyboard('{Escape}')
  await expect(message).not.toBeChecked()
}

async function markAsRead({ canvas, userEvent }: PlayStep) {
  await expect(
    canvas.getByRole('checkbox', { name: `${STUDIO}, Unread` }),
  ).toBeChecked()

  await userEvent.click(canvas.getByRole('button', { name: copy.markRead }))
  await expect(
    canvas.getByRole('checkbox', { name: `${STUDIO}, Read` }),
  ).not.toBeChecked()
}

export const MarkingAsRead: Story = {
  play: markAsRead,
}

export const DeleteAndUndo: Story = {
  play: deleteAndUndo,
}

export const Clearing: Story = {
  play: clearByButtonAndEscape,
}

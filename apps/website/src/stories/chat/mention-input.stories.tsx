import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/mention-input.json'
import { MentionInputShowcase } from '@/examples/chat/mention-input-showcase'

const meta = {
  title: 'Mention input',
  component: MentionInputShowcase,
} satisfies Meta<typeof MentionInputShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function nameByKeyboard({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox')

  await userEvent.type(field, 'Thanks @na')
  await expect(canvas.getByRole('option')).toHaveTextContent('Nadia Osei')

  await userEvent.keyboard('{Enter}')
  await expect(field).toHaveValue('Thanks @Nadia Osei ')

  await userEvent.keyboard('for the invoice')
  await userEvent.click(canvas.getByRole('button', { name: copy.sendLabel }))

  await expect(field).toHaveValue('')
  await waitFor(function commentIsThere() {
    return expect(canvas.getByText('@Nadia Osei')).toBeVisible()
  })
}

async function deleteInOnePress({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox')

  await userEvent.type(field, 'Ask @')
  await userEvent.click(
    canvas.getByRole('option', { name: 'Mila Novak Planning' }),
  )
  await expect(field).toHaveValue('Ask @Mila Novak ')

  await userEvent.keyboard('{Backspace}{Backspace}')
  await expect(field).toHaveValue('Ask ')

  await userEvent.keyboard('Sem')
  await expect(field).toHaveValue('Ask Sem')
}

async function leaveTheList({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByRole('textbox'), '@{Escape}')
  await expect(canvas.queryByRole('option')).toBeNull()

  await userEvent.keyboard('home')
  await expect(canvas.queryByRole('option')).toBeNull()
}

export const NamedByKeyboard: Story = {
  play: nameByKeyboard,
}

export const DeletedAsOne: Story = {
  play: deleteInOnePress,
}

export const ListClosed: Story = {
  play: leaveTheList,
}

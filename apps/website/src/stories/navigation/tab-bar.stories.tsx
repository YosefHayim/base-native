import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/tab-bar.json'
import { TabBarExamples } from '@/examples/navigation/tab-bar-examples'

const meta = {
  title: 'Tab bar',
  component: TabBarExamples,
} satisfies Meta<typeof TabBarExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function receiveAndReadMail({ canvas, userEvent }: PlayStep) {
  const inbox = canvas.getByRole('tab', { name: 'Inbox, 8 unread' })

  await userEvent.click(canvas.getByRole('button', { name: copy.receiveLabel }))
  await expect(inbox).toHaveAccessibleName('Inbox, 9 unread')
  await expect(inbox).toHaveTextContent('9')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.receiveManyLabel }),
  )
  await userEvent.click(canvas.getByRole('button', { name: copy.receiveLabel }))
  await expect(inbox).toHaveAccessibleName('Inbox, 100 unread')
  await expect(inbox).toHaveTextContent('99+')

  await userEvent.click(canvas.getByRole('button', { name: copy.readLabel }))
  await expect(inbox).toHaveAccessibleName('Inbox')
  await waitFor(async function countIsGone() {
    await expect(inbox).toHaveTextContent('Inbox')
    await expect(inbox).not.toHaveTextContent('9')
  })
}

export const Default: Story = {}

export const CountIsSaidAndShown: Story = {
  play: receiveAndReadMail,
}

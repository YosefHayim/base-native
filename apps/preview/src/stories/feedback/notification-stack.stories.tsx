import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/notification-stack.json'
import { NotificationStackShowcase } from '@/examples/feedback/notification-stack-showcase'

const meta = {
  title: 'Notification stack',
  component: NotificationStackShowcase,
} satisfies Meta<typeof NotificationStackShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const [firstMessage] = copy.messages
const pileName = `${copy.messagesLabel}, 4 notifications. ${firstMessage?.title}, ${firstMessage?.description}`

async function fanOutAndRemoveOne({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: pileName }))

  canvas.getByRole('button', { name: 'Remove: Inês Duarte' }).focus()
  await userEvent.keyboard('{Enter}')

  async function expectMessageGone() {
    await expect(canvas.queryByText('Inês Duarte')).toBeNull()
  }

  await waitFor(expectMessageGone)
  await expect(canvas.getByText('Mateus Rocha')).toBeInTheDocument()

  await userEvent.click(canvas.getByRole('button', { name: 'Show less' }))
  await expect(
    canvas.getByRole('button', {
      name: pileName.replace('4', '3'),
    }),
  ).toHaveFocus()
}

async function clearByKeyboard({ canvas, userEvent }: PlayStep) {
  const pile = canvas.getByRole('button', { name: pileName })

  pile.focus()
  await userEvent.keyboard('{Delete}')

  async function expectPileGone() {
    await expect(canvas.queryByText('Mateus Rocha')).toBeNull()
  }

  await waitFor(expectPileGone)

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseUndo }))
  await expect(canvas.getByRole('button', { name: pileName })).toBeVisible()
}

export const OneSwipedAway: Story = {
  play: fanOutAndRemoveOne,
}

export const PileClearedAndBroughtBack: Story = {
  play: clearByKeyboard,
}

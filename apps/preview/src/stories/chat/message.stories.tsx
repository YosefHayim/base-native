import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/message.json'
import {
  MessageExamples,
  ReactionsExample,
  StatusExample,
} from '@/examples/chat/message-examples'
import { MessageShowcase } from '@/examples/chat/message-showcase'

const meta = {
  title: 'Message',
  component: MessageExamples,
} satisfies Meta<typeof MessageExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function answerAndTakeItBack({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', { name: copy.showcaseField })

  await userEvent.type(field, 'Signed off')
  await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
  await expect(await canvas.findByText('Signed off')).toBeVisible()
  await expect(field).toHaveValue('')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseUnsend }),
  )
  await expect(field).toHaveValue('Signed off')
}

async function addOneToTheFirstReaction({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: `${copy.likeLabel} ${copy.likeStart}` }),
  )

  await expect(
    canvas.getByRole('button', { name: `${copy.likeLabel} ${copy.likeNext}` }),
  ).toBeVisible()
}

export const EveryExample: Story = {}

export const AnsweredInTheChatInput: Story = {
  render: MessageShowcase,
  play: answerAndTakeItBack,
}

export const APressAddsToAReaction: Story = {
  render: ReactionsExample,
  play: addOneToTheFirstReaction,
}

export const ReadAndOnlySent: Story = {
  render: StatusExample,
}

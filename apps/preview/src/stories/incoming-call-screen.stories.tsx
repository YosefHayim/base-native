import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { IncomingCallScreen } from 'base-native/incoming-call-screen'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/incoming-call-screen.json'
import { YouAtHome } from '@/docs/call-pictures-example'

const meta = {
  title: 'Incoming call screen',
  component: IncomingCallScreen,
  args: {
    person: { name: copy.person },
    note: copy.note,
    onAccept: fn(),
    onDecline: fn(),
    onReply: fn(),
    onSilence: fn(),
    onCallBack: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof IncomingCallScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function silenceAndDecline({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Silence' }))
  await expect(args.onSilence).toHaveBeenCalledOnce()
  await expect(
    canvas.getByText('Quiet now. For Noa Levi it still rings.'),
  ).toBeVisible()
  await expect(args.onDecline).not.toHaveBeenCalled()

  await userEvent.click(canvas.getByRole('button', { name: 'Decline' }))
  await expect(args.onDecline).toHaveBeenCalledOnce()
}

async function answerWithMessage({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Message' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Is it urgent?' }))
  await expect(args.onReply).toHaveBeenCalledExactlyOnceWith('Is it urgent?')
  await expect(await canvas.findByText('Sent to Noa Levi')).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Accept' })).toBeNull()
}

async function acceptWithoutVideo({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Without video' }))
  await expect(args.onAccept).toHaveBeenCalledExactlyOnceWith('voice')
}

async function acceptTwice({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Accept' }))
  await expect(await canvas.findByRole('alert')).toHaveTextContent(copy.busy)

  await userEvent.click(canvas.getByRole('button', { name: 'Accept' }))
  await expect(args.onAccept).toHaveBeenCalledTimes(2)
}

export const Silencing: Story = {
  play: silenceAndDecline,
}

export const AnsweringWithMessage: Story = {
  play: answerWithMessage,
}

export const WithoutVideo: Story = {
  args: { kind: 'video', picture: <YouAtHome /> },
  play: acceptWithoutVideo,
}

export const NotConnecting: Story = {
  args: {
    onAccept: fn(function refuse() {
      return { message: copy.busy }
    }),
  },
  play: acceptTwice,
}

export const Missed: Story = {
  args: { status: 'missed', note: copy.missedNote },
}

export const RightToLeft: Story = {
  render: function showRightToLeft(args) {
    return (
      <DirectionProvider direction="rtl">
        <IncomingCallScreen {...args} />
      </DirectionProvider>
    )
  },
}

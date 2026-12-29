import type { Meta, StoryObj } from '@storybook/react-native'
import { type ComponentProps, useState } from 'react'
import { Pressable, Text } from 'react-native'
import { expect, fn } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { IncomingCallScreen } from 'touchmade/incoming-call-screen'

import copy from '@/copy/incoming-call-screen.json'
import { YouAtHome } from '@/docs/example-apps/call-pictures-example'
import { exampleApp } from '@/docs/example-apps/example-app'

const meta = {
  title: 'Incoming call screen',
  component: IncomingCallScreen,
  args: {
    callId: 'noa-calls',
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

type IncomingCallProps = ComponentProps<typeof IncomingCallScreen>

// One screen in the app shows every call that comes in.
function TwoCallers(props: IncomingCallProps) {
  const [hasSecondCall, setHasSecondCall] = useState(false)

  return (
    <>
      <IncomingCallScreen
        {...props}
        {...(hasSecondCall && {
          callId: 'daniel-calls',
          person: { name: 'Daniel Roth' },
        })}
      />
      <Pressable
        role="button"
        onPress={function callAsDaniel() {
          setHasSecondCall(true)
        }}
      >
        <Text>Daniel calls</Text>
      </Pressable>
    </>
  )
}

function showTwoCallers(args: IncomingCallProps) {
  return <TwoCallers {...args} />
}

async function keepWordsFromDaniel({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Silence' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Message' }))
  await userEvent.type(
    canvas.getByRole('textbox', { name: 'Your own words' }),
    'I miss you',
  )

  await userEvent.click(canvas.getByRole('button', { name: 'Daniel calls' }))
  await expect(canvas.getByText('Daniel Roth')).toBeVisible()
  await expect(canvas.getByRole('button', { name: 'Silence' })).toBeVisible()
  await expect(canvas.queryByText('Quiet now', { exact: false })).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Message' }))
  await expect(
    canvas.getByRole('textbox', { name: 'Your own words' }),
  ).toHaveValue('')
}

async function ringAfterReply({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Message' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Is it urgent?' }))
  await expect(await canvas.findByText('Sent to Noa Levi')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Daniel calls' }))
  await expect(canvas.queryByText('Sent to', { exact: false })).toBeNull()
  await expect(canvas.getByRole('button', { name: 'Accept' })).toBeVisible()
}

async function acceptOnly({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Accept' }))
  await expect(canvas.getByText('Connecting')).toBeVisible()

  const decline = canvas.getByRole('button', { name: 'Decline' })

  await expect(decline).toHaveAttribute('aria-disabled', 'true')
  decline.click()
  await expect(args.onDecline).not.toHaveBeenCalled()
}

async function keepOwnWords({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Message' }))

  const field = canvas.getByRole('textbox', { name: 'Your own words' })

  await userEvent.type(field, 'I am in the studio')
  await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
  await expect(await canvas.findByRole('alert')).toBeVisible()
  await expect(field).toHaveValue('I am in the studio')
}

export const SecondCaller: Story = {
  render: showTwoCallers,
  play: keepWordsFromDaniel,
}

export const SecondCallerAfterReply: Story = {
  render: showTwoCallers,
  play: ringAfterReply,
}

export const Connecting: Story = {
  args: { onAccept: fn(exampleApp.neverAnswers) },
  play: acceptOnly,
}

export const ReplyRefused: Story = {
  args: {
    onReply: fn(function refuse() {
      return { message: copy.busy }
    }),
  },
  play: keepOwnWords,
}

export const ReplyLost: Story = {
  args: { onReply: fn(exampleApp.losesConnection) },
  play: keepOwnWords,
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

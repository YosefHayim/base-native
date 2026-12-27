import type { Meta, StoryObj } from '@storybook/react-native'
import { ConversationScreen } from 'base-native/conversation-screen'
import { DirectionProvider } from 'base-native/direction'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import {
  ConversationExample,
  exampleGroupMessages,
  exampleMessages,
  noa,
} from '@/docs/conversation-example'

const meta = {
  title: 'Conversation screen',
  component: ConversationScreen,
  args: {
    person: noa,
    messages: exampleMessages,
    onSend: fn(),
    onResend: fn(),
    onRetry: fn(),
  },
  decorators: [
    function inARoom(ShowStory) {
      return (
        <View style={looks.room}>
          <ShowStory />
        </View>
      )
    },
  ],
} satisfies Meta<typeof ConversationScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function answerMessage({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByText('Shall we glaze the others on Thursday?'),
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Answer' }))
  await expect(canvas.getByText('Answer to Noa Levi')).toBeInTheDocument()

  const field = canvas.getByRole('textbox', { name: 'Message' })

  await expect(field).toHaveFocus()
  await userEvent.keyboard('Thursday is good')
  await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
  await expect(args.onSend).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      text: 'Thursday is good',
      answerTo: 'thursday',
    }),
  )
  await expect(canvas.queryByText('Answer to Noa Levi')).toBeNull()
}

async function sendOnceMore({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Not sent. Try again' }),
  )
  await expect(args.onResend).toHaveBeenCalledExactlyOnceWith('nine')
}

async function writeToNoa({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', { name: 'Message' })

  await userEvent.type(field, 'See you Thursday')
  await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
  await expect(field).toHaveValue('')
  await expect(await canvas.findByText('See you Thursday')).toBeVisible()
}

const NEWS_OF_NOA = '1 new message. Noa Levi: One more from Noa'
const longMessages = Array.from({ length: 2000 }, writeLongMessage)

function writeLongMessage(_empty: unknown, index: number) {
  const day = Math.floor(index / 50) + 1
  const isMine = index % 3 == 0
  const more = ' and the glaze is still wet'.repeat(index % 4)

  return {
    id: `long-${index}`,
    text: `Cup ${index}${more}`,
    day: `Day ${day}`,
    time: '10:00',
    mine: isMine,
    ...(index == 1990 && { answerTo: 'long-304' }),
  }
}

// Two thousand messages. The oldest 500 load above, a new one comes in below.
function LongConversation({ firstUnreadId }: { firstUnreadId?: string }) {
  const [messages, setMessages] = useState(longMessages.slice(500))

  return (
    <>
      <ConversationScreen
        firstUnreadId={firstUnreadId}
        messages={messages}
        person={noa}
        onLoadEarlier={function loadEarlier() {
          setMessages([...longMessages.slice(0, 500), ...messages])
        }}
        onSend={fn()}
      />
      <Pressable
        role="button"
        onPress={function writeAsNoa() {
          setMessages([
            ...messages,
            {
              id: `new-${messages.length}`,
              text: 'One more from Noa',
              day: 'Day 40',
              time: '10:05',
              mine: false,
            },
          ])
        }}
      >
        <Text>Noa writes</Text>
      </Pressable>
    </>
  )
}

function readTop(element: HTMLElement) {
  return element.getBoundingClientRect().top
}

function findScroller(element: HTMLElement) {
  let scroller = element

  while (getComputedStyle(scroller).overflowY != 'auto') {
    if (scroller.parentElement == null) {
      throw new Error('The message is not in a list')
    }

    scroller = scroller.parentElement
  }

  return scroller
}

// The list draws a screen or two around what is in sight, a moment later.
async function waitForStillness(scroller: HTMLElement) {
  let heightBefore = 0

  await waitFor(
    function isStill() {
      const height = scroller.scrollHeight
      const wasHeight = heightBefore

      heightBefore = height
      expect(height).toBe(wasHeight)
    },
    { interval: 200, timeout: 5000 },
  )
}

async function keepPlace({ canvas, userEvent }: PlayStep) {
  const newest = canvas.getByText('Cup 1999', { exact: false })
  const scroller = findScroller(newest)

  function isInSight(element: HTMLElement) {
    const top = readTop(element)
    const room = scroller.getBoundingClientRect()

    return top >= room.top && top < room.bottom
  }

  function findInSight() {
    const inSight = canvas
      .getAllByText('Cup ', { exact: false })
      .filter(isInSight)

    return inSight[2]
  }

  await expect(isInSight(newest)).toBe(true)
  await expect(
    canvas.getAllByText('Cup ', { exact: false }).length,
  ).toBeLessThan(200)

  // A new message below doesn't move what is being read.
  scroller.scrollTop = 900
  await canvas.findByRole('button', { name: 'Go to the newest message' })

  const readMessage = findInSight()

  if (readMessage == null) {
    throw new Error('No message is in sight')
  }

  const topBefore = readTop(readMessage)

  await userEvent.click(canvas.getByRole('button', { name: 'Noa writes' }))
  await canvas.findByRole('button', { name: NEWS_OF_NOA })
  await waitFor(function staysInPlace() {
    expect(Math.abs(readTop(readMessage) - topBefore)).toBeLessThan(1)
  })

  // Neither do older ones above.
  await waitFor(
    function reachOldest() {
      scroller.scrollTop = scroller.scrollHeight
      expect(
        isInSight(canvas.getByRole('button', { name: 'Earlier messages' })),
      ).toBe(true)
      expect(isInSight(canvas.getByText('Cup 500'))).toBe(true)
    },
    { timeout: 10_000 },
  )

  await waitForStillness(scroller)
  scroller.scrollTop = scroller.scrollHeight
  await waitForStillness(scroller)

  const oldTop = readTop(canvas.getByText('Cup 500'))

  await userEvent.click(
    canvas.getByRole('button', { name: 'Earlier messages' }),
  )
  await canvas.findByText('Cup 499', { exact: false })
  await expect(
    Math.abs(readTop(canvas.getByText('Cup 500')) - oldTop),
  ).toBeLessThan(1)

  // From the newest to a message 1,700 lines up, that was never drawn.
  await userEvent.click(canvas.getByRole('button', { name: NEWS_OF_NOA }))
  await userEvent.click(
    await canvas.findByRole('button', { name: 'Noa Levi: Cup 304' }),
  )
  await waitFor(
    function standsAtAnswered() {
      const shown = canvas.getAllByText('Cup 304')

      expect(shown.some(isInSight)).toBe(true)
      expect(scroller.scrollTop).toBeGreaterThan(50_000)
    },
    { timeout: 5000 },
  )
}

const failedMessages = exampleMessages.map(function failOne(message) {
  if (message.id == 'nine') {
    return { ...message, status: 'failed' } as const
  }

  return message
})

export const Answering: Story = {
  play: answerMessage,
}

export const TwoThousandMessages: Story = {
  render: function showLong() {
    return <LongConversation />
  },
  play: keepPlace,
}

export const ManyUnread: Story = {
  render: function showUnread() {
    return <LongConversation firstUnreadId="long-1800" />
  },
  play: async function openAtUnread({ canvas }) {
    await waitFor(
      function standsAtUnread() {
        const unreadLine = canvas.getByText('200 new messages')
        const room = findScroller(unreadLine).getBoundingClientRect()
        const wayBelowBar = readTop(unreadLine) - room.top

        expect(unreadLine).toBeVisible()
        expect(wayBelowBar).toBeGreaterThanOrEqual(0)
        expect(wayBelowBar).toBeLessThan(60)
      },
      { timeout: 5000 },
    )
  },
}

export const NotSent: Story = {
  args: { messages: failedMessages },
  play: sendOnceMore,
}

export const Writing: Story = {
  render: function showExample() {
    return <ConversationExample />
  },
  play: writeToNoa,
}

export const Group: Story = {
  args: { group: true, messages: exampleGroupMessages },
}

export const Offline: Story = {
  args: { status: 'offline' },
}

export const Empty: Story = {
  args: { messages: [] },
}

export const RightToLeft: Story = {
  render: function showRightToLeft(args) {
    return (
      <DirectionProvider direction="rtl">
        <ConversationScreen {...args} />
      </DirectionProvider>
    )
  },
}

const looks = StyleSheet.create({
  room: {
    width: 360,
    height: 720,
  },
})

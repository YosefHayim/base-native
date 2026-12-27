import type { Meta, StoryObj } from '@storybook/react-native'
import { ConversationScreen } from 'base-native/conversation-screen'
import { DirectionProvider } from 'base-native/direction'
import { type ComponentProps, useState } from 'react'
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
    conversationId: 'noa',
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
        conversationId="noa"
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

type ConversationProps = ComponentProps<typeof ConversationScreen>

interface ChangingConversationProps extends ConversationProps {
  later: Partial<ConversationProps>
}

// The app gives the screen something new while it is open.
function ChangingConversation({ later, ...first }: ChangingConversationProps) {
  const [isLater, setIsLater] = useState(false)

  return (
    <>
      <ConversationScreen {...first} {...(isLater && later)} />
      <Pressable
        role="button"
        onPress={function goOn() {
          setIsLater(true)
        }}
      >
        <Text>Later</Text>
      </Pressable>
    </>
  )
}

const danielsChat = {
  conversationId: 'daniel',
  person: { name: 'Daniel Roth' },
  messages: [
    { id: 'parcel', text: 'The parcel is here', day: 'Today', time: '10:00' },
  ],
}

async function keepDraftFromDaniel({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByText('Shall we glaze the others on Thursday?'),
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Answer' }))
  await userEvent.keyboard('Daniel must not know')
  await userEvent.click(canvas.getByRole('button', { name: 'Later' }))

  await expect(canvas.getByText('The parcel is here')).toBeVisible()
  await expect(canvas.queryByText('Answer to Noa Levi')).toBeNull()

  const field = canvas.getByRole('textbox', { name: 'Message' })

  await expect(field).toHaveValue('')
  await userEvent.type(field, 'Thank you')
  await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
  await expect(args.onSend).toHaveBeenCalledExactlyOnceWith({
    text: 'Thank you',
    answerTo: undefined,
  })
}

async function pressResendTwice({ canvas, args }: PlayStep) {
  const resend = canvas.getByRole('button', { name: 'Not sent. Try again' })

  resend.click()
  resend.click()
  await expect(args.onResend).toHaveBeenCalledExactlyOnceWith('nine')
}

async function openAtLateUnread({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Later' }))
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
  // What was only loaded isn't news.
  await expect(
    canvas.queryByText('Noa Levi: Cup 1999', { exact: false }),
  ).toBeNull()
}

async function seeWhyNothingLoads({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Earlier messages' }),
  )
  await expect(await canvas.findByRole('alert')).toHaveTextContent(
    "Earlier messages didn't load",
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
  await expect(args.onLoadEarlier).toHaveBeenCalledTimes(2)
}

let drawingCount = 0

// Only a drawn message reads its time.
const countedMessages = exampleMessages.map(function countDrawings(message) {
  return {
    ...message,
    get time() {
      drawingCount += 1

      return message.time
    },
  }
})

// An app that saves every letter, so it draws itself again each time.
function ConversationWithSavedDraft() {
  const [, setDraft] = useState('')

  return (
    <ConversationScreen
      conversationId="noa"
      messages={countedMessages}
      person={{ ...noa }}
      onDraftChange={setDraft}
      onSend={function send() {}}
    />
  )
}

async function typeWithoutDrawing({ canvas, userEvent }: PlayStep) {
  await expect(drawingCount).toBeGreaterThan(0)
  drawingCount = 0
  await userEvent.type(
    canvas.getByRole('textbox', { name: 'Message' }),
    'Hello',
  )
  await expect(drawingCount).toBe(0)
}

function listSpokenWords(canvasElement: HTMLElement) {
  return [...canvasElement.querySelectorAll('[aria-live="polite"]')]
    .map(function readWords({ textContent }) {
      return textContent
    })
    .filter(function isSpoken(words) {
      return words != ''
    })
}

const okOnce = { text: 'Ok', day: 'Today', time: '10:00' }

// The same word twice, and somebody who stops typing without sending.
function ShortAnswers(props: ConversationProps) {
  const [step, setStep] = useState(0)
  const answers = [
    { ...okOnce, id: 'first-ok' },
    { ...okOnce, id: 'second-ok' },
  ].slice(0, step)
  const typingNames = [[], [], [], ['Noa'], []][step] ?? []

  return (
    <>
      <ConversationScreen
        {...props}
        messages={[...exampleMessages, ...answers]}
        typingNames={typingNames}
      />
      <Pressable
        role="button"
        onPress={function goOn() {
          setStep(step + 1)
        }}
      >
        <Text>Later</Text>
      </Pressable>
    </>
  )
}

async function hearEveryMessageOnce({
  canvas,
  canvasElement,
  userEvent,
}: PlayStep) {
  const later = canvas.getByRole('button', { name: 'Later' })

  await expect(listSpokenWords(canvasElement)).toEqual([])
  await userEvent.click(later)

  const [firstWords] = listSpokenWords(canvasElement)

  await expect(firstWords).toContain('Noa Levi: Ok')
  await userEvent.click(later)

  const [secondWords] = listSpokenWords(canvasElement)

  await expect(secondWords).toContain('Noa Levi: Ok')
  // A screen reader only says what changed.
  await expect(secondWords).not.toBe(firstWords)

  await userEvent.click(later)
  await expect(listSpokenWords(canvasElement)).toContain('Noa is typing')
  await expect(listSpokenWords(canvasElement)).toContain(secondWords)
  await userEvent.click(later)
  await expect(listSpokenWords(canvasElement)).toEqual([secondWords])
}

export const AnotherConversation: Story = {
  render: function showChanging(args) {
    return <ChangingConversation {...args} later={danielsChat} />
  },
  play: keepDraftFromDaniel,
}

export const ResendingTwice: Story = {
  args: { messages: failedMessages },
  play: pressResendTwice,
}

export const LoadsAfterOpening: Story = {
  args: { status: 'loading', messages: [], firstUnreadId: 'long-1800' },
  render: function showChanging(args) {
    return (
      <ChangingConversation
        {...args}
        later={{ status: 'ready', messages: longMessages }}
      />
    )
  },
  play: openAtLateUnread,
}

export const EarlierFails: Story = {
  args: {
    onLoadEarlier: fn(async function loseConnection() {
      throw new Error('Network request failed')
    }),
  },
  play: seeWhyNothingLoads,
}

export const TypingDrawsNothing: Story = {
  render: function showSavedDraft() {
    return <ConversationWithSavedDraft />
  },
  play: typeWithoutDrawing,
}

export const Announcing: Story = {
  render: function showShortAnswers(args) {
    return <ShortAnswers {...args} />
  },
  play: hearEveryMessageOnce,
}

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

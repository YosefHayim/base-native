import type { Meta, StoryObj } from '@storybook/react-native'
import { type ComponentProps, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, fn, waitFor } from 'storybook/test'
import {
  type ConversationMessage,
  ConversationScreen,
} from 'touchmade/conversation-screen'
import { DirectionProvider } from 'touchmade/direction'

import {
  ConversationExample,
  exampleGroupMessages,
  exampleMessages,
  noa,
} from '@/docs/example-apps/conversation-example'
import { wait, waitForFrame } from '@/stories/steps/wait'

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
        <View style={styles.room}>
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
    ...(index == 1990 && { answerTo: 'long-1760' }),
  }
}

interface LongConversationProps {
  firstMessageIndex: number
  firstUnreadId?: string
}

// Two thousand messages. Those before the first one load above, a new one comes
// in below.
function LongConversation({
  firstMessageIndex,
  firstUnreadId,
}: LongConversationProps) {
  const [messages, setMessages] = useState(
    longMessages.slice(firstMessageIndex),
  )

  return (
    <>
      <ConversationScreen
        conversationId="noa"
        firstUnreadId={firstUnreadId}
        messages={messages}
        person={noa}
        onLoadEarlier={function loadEarlier() {
          setMessages([
            ...longMessages.slice(0, firstMessageIndex),
            ...messages,
          ])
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

// Short enough to be drawn at once. Noa takes one back that is out of sight.
function ShrinkingConversation() {
  const [messages, setMessages] = useState(longMessages.slice(0, 18))

  return (
    <>
      <ConversationScreen
        conversationId="noa"
        messages={messages}
        person={noa}
        onSend={fn()}
      />
      <Pressable
        role="button"
        onPress={function deleteAsNoa() {
          setMessages(messages.toSpliced(15, 1))
        }}
      >
        <Text>Noa deletes one</Text>
      </Pressable>
    </>
  )
}

async function keepPlaceAtOldest({ canvas, userEvent }: PlayStep) {
  const scroller = findScroller(canvas.getByText('Cup 17', { exact: false }))

  scroller.scrollTop = scroller.scrollHeight
  await canvas.findByRole('button', { name: 'Go to the newest message' })

  const topBefore = readTop(canvas.getByText('Cup 0'))

  await userEvent.click(canvas.getByRole('button', { name: 'Noa deletes one' }))
  await waitFor(function isDeleted() {
    expect(canvas.queryByText('Cup 15', { exact: false })).toBeNull()
  })
  await expect(
    Math.abs(readTop(canvas.getByText('Cup 0')) - topBefore),
  ).toBeLessThan(1)
}

const EDITED_TEXT =
  'The kiln is free on Thursday, and again on Sunday. '.repeat(20)

// Noa makes a new message much longer, between two looks at the old one.
function EditedConversation() {
  const [messages, setMessages] = useState([
    ...longMessages.slice(1746, 1796),
    ...longMessages.slice(1985, 1995),
  ])

  return (
    <>
      <ConversationScreen
        conversationId="noa"
        messages={messages}
        person={noa}
        onSend={fn()}
      />
      <Pressable
        role="button"
        onPress={function editAsNoa() {
          setMessages(
            messages.map(function editOne(message) {
              if (message.id == 'long-1988') {
                return { ...message, text: EDITED_TEXT }
              }

              return message
            }),
          )
        }}
      >
        <Text>Noa edits one</Text>
      </Pressable>
    </>
  )
}

async function goToAnsweredTwice(step: PlayStep) {
  const { canvas, userEvent } = step

  await goToAnswered(step)
  await userEvent.click(
    await canvas.findByRole('button', { name: 'Go to the newest message' }),
  )
  // The list glides there, which takes most of a second.
  await waitFor(
    function isAtNewest() {
      expect(
        canvas.queryByRole('button', { name: 'Go to the newest message' }),
      ).toBeNull()
    },
    { timeout: 5000 },
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Noa edits one' }))
  await canvas.findByText(EDITED_TEXT.trim())
  await goToAnswered(step)
}

// From the newest to a message far up, that was never drawn.
async function goToAnswered({ canvas, userEvent }: PlayStep) {
  const quoteName = 'Noa Levi: Cup 1760'
  const [newestQuote] = await canvas.findAllByRole('button', {
    name: quoteName,
  })

  if (newestQuote == null) {
    throw new Error('No message answers another one')
  }

  const scroller = findScroller(newestQuote)
  let scrolledBefore = scroller.scrollTop

  await userEvent.click(newestQuote)
  await waitFor(
    function standsAtAnswered() {
      const wasAt = scrolledBefore

      // Gliding past it isn't enough.
      scrolledBefore = scroller.scrollTop
      expect(scrolledBefore).toBe(wasAt)

      const room = scroller.getBoundingClientRect()
      const quotes = canvas.queryAllByRole('button', { name: quoteName })

      // A quote says the same, and may still be in sight itself.
      const answeredInSight = canvas
        .getAllByText('Cup 1760')
        .filter(function isMessageInSight(element) {
          const top = readTop(element)
          const isInQuote = quotes.some(function holdsIt(quote) {
            return quote.contains(element)
          })

          return isInQuote == false && top >= room.top && top < room.bottom
        })

      expect(answeredInSight).toHaveLength(1)
    },
    { timeout: 5000 },
  )
}

async function keepPlace(step: PlayStep) {
  const { canvas, userEvent } = step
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

  // Neither do older ones above. The list draws a few rows at a time on the way
  // to the oldest message. This runs after each of them, so it only reads the
  // words: a search by role takes far longer.
  await waitFor(
    function reachOldest() {
      scroller.scrollTop = scroller.scrollHeight
      expect(scroller).toHaveTextContent('Cup 1900')
    },
    { timeout: 5000 },
  )

  // A browser scrolls to a button that gets the focus. That happens before the
  // place is read, so only the older messages could still move it.
  const earlierButton = canvas.getByRole('button', { name: 'Earlier messages' })

  await expect(isInSight(earlierButton)).toBe(true)
  earlierButton.focus()

  const oldestMessage = canvas.getByText('Cup 1900')
  const oldTop = readTop(oldestMessage)

  await expect(isInSight(oldestMessage)).toBe(true)
  await userEvent.click(earlierButton)
  await canvas.findByText('Cup 1899', { exact: false })
  await waitFor(function staysBelowOlderOnes() {
    const newTop = readTop(canvas.getByText('Cup 1900'))

    expect(Math.abs(newTop - oldTop)).toBeLessThan(1)
  })
  await expect(
    canvas.getAllByText('Cup ', { exact: false }).length,
  ).toBeLessThan(200)

  await userEvent.click(canvas.getByRole('button', { name: NEWS_OF_NOA }))
  await goToAnswered(step)
}

interface OwnMessageProps {
  first: readonly ConversationMessage[]
}

function ConversationWithOwnMessage({ first }: OwnMessageProps) {
  const [messages, setMessages] = useState([...first])

  return (
    <>
      <ConversationScreen
        conversationId="noa"
        messages={messages}
        person={noa}
        onSend={fn()}
      />
      <Pressable
        role="button"
        onPress={function writeOwn() {
          setMessages([
            ...messages,
            {
              id: 'own',
              text: 'On my way',
              day: 'Day 40',
              time: '10:05',
              mine: true,
            },
          ])
        }}
      >
        <Text>You write</Text>
      </Pressable>
    </>
  )
}

// Down is towards the newest message.
function turnWheelDown(scroller: HTMLElement, distance: number) {
  scroller.dispatchEvent(
    new WheelEvent('wheel', {
      deltaY: distance,
      bubbles: true,
      cancelable: true,
    }),
  )
}

// Longer than the list waits before it checks whether it arrived. A new list
// knows its own height by then too, and glides instead of jumping.
async function waitUntilArrived() {
  await wait(600)
}

async function scrollAwayFromQuote({ canvas }: PlayStep) {
  const quote = await canvas.findByRole('button', {
    name: 'Noa Levi: Cup 1760',
  })
  const scroller = findScroller(quote)

  // The list glides only to a message that is drawn already.
  await waitFor(
    function isAnsweredDrawn() {
      expect(canvas.getAllByText('Cup 1760')).toHaveLength(2)
    },
    { timeout: 5000 },
  )
  await waitUntilArrived()
  quote.click()

  // The first step of the glide.
  await new Promise(function waitForStep(resolve) {
    scroller.addEventListener('scroll', resolve, { once: true })
  })
  turnWheelDown(scroller, 1000)

  const topAfterWheel = readTop(quote)

  await waitUntilArrived()

  // The browser still finishes the step of the glide that it was drawing.
  await expect(Math.abs(readTop(quote) - topAfterWheel)).toBeLessThan(300)
}

async function sendWhileLookingForQuote({ canvas }: PlayStep) {
  const quote = await canvas.findByRole('button', {
    name: 'Noa Levi: Cup 1760',
  })
  const scroller = findScroller(quote)

  quote.click()
  canvas.getByRole('button', { name: 'You write' }).click()
  await waitUntilArrived()

  // On a slow computer the list may still be gliding there.
  await waitFor(
    function isAtNewest() {
      expect(scroller.scrollTop).toBeLessThan(40)
    },
    { timeout: 5000 },
  )
  await expect(canvas.getByText('On my way')).toBeVisible()
}

async function scrollAwayFromOldest({ canvas }: PlayStep) {
  const scroller = findScroller(canvas.getByText('Cup 17', { exact: false }))

  await waitUntilArrived()
  scroller.scrollTop = scroller.scrollHeight
  await waitUntilArrived()

  const topBefore = readTop(canvas.getByText('Cup 0'))

  turnWheelDown(scroller, 200)
  canvas.getByRole('button', { name: 'Noa deletes one' }).click()
  await waitFor(function isDeleted() {
    expect(canvas.queryByText('Cup 15', { exact: false })).toBeNull()
  })
  await waitUntilArrived()

  // Older messages went up by what was scrolled.
  const wayUp = topBefore - readTop(canvas.getByText('Cup 0'))

  await expect(wayUp).toBeGreaterThan(100)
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
      const unreadLine = canvas.getByText('150 new messages')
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
  args: { status: 'loading', messages: [], firstUnreadId: 'long-1850' },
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
    return <LongConversation firstMessageIndex={1900} />
  },
  play: keepPlace,
}

export const EditedBetweenTwoLooks: Story = {
  render: function showEdited() {
    return <EditedConversation />
  },
  play: goToAnsweredTwice,
}

export const OneDeletedBelow: Story = {
  render: function showShrinking() {
    return <ShrinkingConversation />
  },
  play: keepPlaceAtOldest,
}

export const ScrolledAwayFromQuote: Story = {
  render: function showDrawnQuote() {
    return (
      <ConversationWithOwnMessage
        first={[
          ...longMessages.slice(1756, 1764),
          {
            id: 'plan',
            text: EDITED_TEXT.repeat(3),
            day: 'Day 36',
            time: '10:01',
          },
          ...longMessages.slice(1988, 1995),
        ]}
      />
    )
  },
  play: scrollAwayFromQuote,
}

export const SentWhileLookingForQuote: Story = {
  render: function showFarQuote() {
    return <ConversationWithOwnMessage first={longMessages.slice(1700, 1995)} />
  },
  play: sendWhileLookingForQuote,
}

export const ScrolledAwayFromOldest: Story = {
  render: function showShrinking() {
    return <ShrinkingConversation />
  },
  play: scrollAwayFromOldest,
}

export const ManyUnread: Story = {
  render: function showUnread() {
    return (
      <LongConversation firstMessageIndex={500} firstUnreadId="long-1850" />
    )
  },
  play: async function openAtUnread({ canvas }) {
    await waitFor(
      function standsAtUnread() {
        const unreadLine = canvas.getByText('150 new messages')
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

function ConversationBehindAButton() {
  const [isOpen, setIsOpen] = useState(false)

  if (isOpen) {
    return (
      <View style={styles.lowRoom}>
        <ConversationScreen
          conversationId="noa"
          firstUnreadId="thursday"
          messages={exampleMessages}
          person={noa}
          onSend={ignoreMessage}
        />
      </View>
    )
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={function openConversation() {
        setIsOpen(true)
      }}
    >
      <Text>Open</Text>
    </Pressable>
  )
}

function ignoreMessage() {}

const LOOKED_AT_MILLISECONDS = 700

// Everything new fits on the screen, so it opens at the newest message.
async function openWithoutJump({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Open' }))

  const unreadLine = await canvas.findByText('2 new messages')
  const scroller = findScroller(unreadLine)
  const seenPlaces = new Set<number>()
  const openedAt = performance.now()

  while (performance.now() - openedAt < LOOKED_AT_MILLISECONDS) {
    await waitForFrame()

    if (getComputedStyle(scroller).opacity == '1') {
      seenPlaces.add(Math.round(scroller.scrollTop))
    }
  }

  await expect([...seenPlaces]).toEqual([0])
}

export const FewUnread: Story = {
  render: ConversationBehindAButton,
  play: openWithoutJump,
}

const photoMessages: ConversationMessage[] = [
  {
    id: 'photo',
    text: '',
    day: 'Today',
    time: '09:20',
    attachment: <Text>A blue bowl</Text>,
    attachmentLabel: 'Photo',
  },
]

async function answerPhoto({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Noa Levi, 09:20: Photo' }),
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Answer' }))
  await expect(canvas.getByText('Photo')).toBeVisible()
  await userEvent.keyboard('Lovely{Enter}')
  await expect(args.onSend).toHaveBeenCalledExactlyOnceWith({
    text: 'Lovely',
    answerTo: 'photo',
  })
}

export const PhotoWithoutWords: Story = {
  args: { messages: photoMessages },
  play: answerPhoto,
}

function ConversationWithRecorder() {
  const [isRecording, setIsRecording] = useState(false)

  return (
    <>
      <ConversationScreen
        aboveField={<Text>Nothing leaves this phone</Text>}
        conversationId="noa"
        messages={exampleMessages}
        person={noa}
        showFieldActions={function showActions({ text, onChangeText }) {
          return (
            <Pressable
              role="button"
              onPress={function addWord() {
                onChangeText(`${text} bowl`)
              }}
            >
              <Text>Add a word</Text>
            </Pressable>
          )
        }}
        onSend={fn()}
        {...(isRecording && { insteadOfField: <Text>Recording</Text> })}
      />
      <Pressable
        role="button"
        onPress={function toggleRecording() {
          setIsRecording(isRecording == false)
        }}
      >
        <Text>Microphone</Text>
      </Pressable>
    </>
  )
}

async function recordAndComeBack({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', { name: 'Message' })
  const microphone = canvas.getByRole('button', { name: 'Microphone' })

  await userEvent.type(field, 'A blue')
  await userEvent.click(canvas.getByRole('button', { name: 'Add a word' }))
  await expect(field).toHaveValue('A blue bowl')

  await userEvent.click(microphone)
  await expect(canvas.getByText('Recording')).toBeVisible()
  await expect(field).not.toBeVisible()

  await userEvent.click(microphone)
  await expect(field).toBeVisible()
  await expect(field).toHaveValue('A blue bowl')
}

export const RecorderInTheField: Story = {
  render: ConversationWithRecorder,
  play: recordAndComeBack,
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

const THURSDAY = 'Shall we glaze the others on Thursday?'

async function giveOneSign({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByText(THURSDAY))
  await userEvent.click(canvas.getByRole('button', { name: 'React: Love it' }))
  await expect(args.onReact).toHaveBeenCalledExactlyOnceWith('thursday', '❤️')
  await expect(
    canvas.queryByRole('button', { name: 'React: Love it' }),
  ).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: '👍 2, yours' }))
  await expect(args.onReact).toHaveBeenLastCalledWith('thursday', '👍')
}

export const Reactions: Story = {
  args: {
    messages: exampleMessages.map(function addSigns(message) {
      if (message.text != THURSDAY) {
        return message
      }

      return { ...message, reactions: [{ emoji: '👍', count: 2, mine: true }] }
    }),
    onReact: fn(),
  },
  play: giveOneSign,
}

async function pullToAnswer({ canvas }: PlayStep) {
  const message = canvas.getByText(THURSDAY)
  const { left, top } = message.getBoundingClientRect()
  const start = { clientX: left + 20, clientY: top + 10, buttons: 1 }

  fireEvent.mouseDown(message, start)

  for (const moved of [20, 50, 100]) {
    fireEvent.mouseMove(message, { ...start, clientX: start.clientX + moved })
  }

  fireEvent.mouseUp(message, { ...start, clientX: start.clientX + 100 })
  // A browser says this too when a mouse lets go.
  fireEvent.click(message)

  await expect(await canvas.findByText('Answer to Noa Levi')).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Answer' })).toBeNull()
  await expect(canvas.getByRole('textbox', { name: 'Message' })).toHaveFocus()
}

export const AnswerByPulling: Story = {
  play: pullToAnswer,
}

async function searchInsteadOfName({ canvas }: PlayStep) {
  await expect(canvas.getByText('Search stands here')).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Video call' })).toBeNull()

  const oldest = canvas.getByText(exampleMessages[0]?.text ?? '')

  await waitFor(function oldestIsInSight() {
    const room = canvas.getByTestId('room').getBoundingClientRect()
    const place = oldest.getBoundingClientRect()

    expect(place.top).toBeGreaterThan(room.top)
    expect(place.bottom).toBeLessThan(room.bottom)
  })
}

export const FoundMessage: Story = {
  args: {
    insteadOfBar: <Text>Search stands here</Text>,
    shownMessageId: exampleMessages[0]?.id,
    onVideoCall: fn(),
  },
  render: function showInALowRoom(args) {
    return (
      <View style={styles.lowRoom} testID="room">
        <ConversationScreen {...args} />
      </View>
    )
  },
  play: searchInsteadOfName,
}

// The list is upside down. The Tab key and a screen reader go by the order on
// the page, so that has to be the order that is seen.
export const ReadsFromTheOldest: Story = {
  render: function showTenMessages() {
    return <LongConversation firstMessageIndex={1990} />
  },
  async play({ canvas }) {
    const newestMessage = await canvas.findByText('Cup 1999', { exact: false })
    const earlierButton = canvas.getByRole('button', {
      name: 'Earlier messages',
    })
    const placeOnPage = earlierButton.compareDocumentPosition(newestMessage)
    const textsOnPage = canvas
      .getAllByText('Cup ', { exact: false })
      .map(function readText({ textContent }) {
        return textContent
      })

    await expect(placeOnPage).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    await expect(textsOnPage).toEqual(textsOnPage.toSorted())
  },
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

const styles = StyleSheet.create({
  room: {
    width: 360,
    height: 720,
  },
  lowRoom: {
    height: 440,
  },
})

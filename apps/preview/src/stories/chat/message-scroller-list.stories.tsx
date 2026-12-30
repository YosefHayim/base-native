import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerList,
  MessageScrollerProvider,
  useMessageScroller,
} from 'touchmade/message-scroller'

import { waitForTwoFrames } from '@/stories/steps/wait'

interface ChatMessage {
  id: string
  text: string
  mine: boolean
}

interface LongChatProps {
  messageCount: number
  // Those before it load above, with a button.
  firstMessageIndex?: number
}

const manyMessages = Array.from({ length: 5000 }, writeMessage)

function writeMessage(_empty: unknown, index: number): ChatMessage {
  const more = ' and the glaze is still wet'.repeat(index % 4)

  return {
    id: `cup-${index}`,
    text: `Cup ${index}.${more}`,
    mine: index % 3 == 0,
  }
}

function LongChat({ messageCount, firstMessageIndex = 0 }: LongChatProps) {
  const [messages, setMessages] = useState(
    manyMessages.slice(firstMessageIndex, messageCount),
  )

  function addMessage(message: ChatMessage) {
    setMessages([...messages, message])
  }

  function writeOn() {
    const newestMessage = messages.at(-1)

    if (newestMessage != null) {
      const text = `${newestMessage.text}${' One more word.'.repeat(30)}`

      setMessages([...messages.slice(0, -1), { ...newestMessage, text }])
    }
  }

  return (
    <MessageScrollerProvider>
      <MessageScroller entrance="none" style={styles.frame}>
        <MessageScrollerList
          header={
            firstMessageIndex > 0 && (
              <Button
                label="Earlier messages"
                variant="secondary"
                onPress={function loadEarlier() {
                  setMessages([
                    ...manyMessages.slice(0, firstMessageIndex),
                    ...messages,
                  ])
                }}
              />
            )
          }
          itemStyle={styles.item}
          messages={messages}
          renderMessage={showMessage}
        />
        <MessageScrollerButton />
        <MessageScrollerButton direction="start" />
      </MessageScroller>

      <View style={styles.buttons}>
        <Button
          label="Noa writes"
          onPress={function writeAsNoa() {
            addMessage({ id: 'noa', text: 'The kiln is hot', mine: false })
          }}
        />
        <Button
          label="You write"
          onPress={function writeOwn() {
            addMessage({ id: 'own', text: 'On my way', mine: true })
          }}
        />
        <Button label="The newest gets longer" onPress={writeOn} />
        <LinkToCup />
      </View>
    </MessageScrollerProvider>
  )
}

function LinkToCup() {
  const { scrollToMessage } = useMessageScroller()

  return (
    <Button
      label="Show cup 1200"
      onPress={function showCup() {
        scrollToMessage('cup-1200')
      }}
    />
  )
}

function showMessage({ text, mine }: ChatMessage) {
  if (mine) {
    return (
      <Bubble align="end" entrance="none">
        <BubbleContent>{text}</BubbleContent>
      </Bubble>
    )
  }

  return (
    <Bubble entrance="none" variant="secondary">
      <BubbleContent>{text}</BubbleContent>
    </Bubble>
  )
}

const styles = StyleSheet.create({
  frame: {
    width: 390,
    height: 600,
    maxWidth: '100%',
  },
  item: {
    paddingHorizontal: 12,
  },
  // Room for the ring of a button that has the focus.
  edge: {
    padding: 12,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 12,
  },
})

const meta = {
  title: 'Message scroller list',
  component: LongChat,
  args: { messageCount: 5000, firstMessageIndex: 0 },
} satisfies Meta<typeof LongChat>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

const TO_LATEST = { name: 'Go to the latest message' }
const TO_FIRST = { name: 'Go to the first message' }
const LONG_WAY = { timeout: 5000 }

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

function readTop(element: HTMLElement) {
  return element.getBoundingClientRect().top
}

function isInSight(element: HTMLElement) {
  const { top, bottom } = element.getBoundingClientRect()
  const room = findScroller(element).getBoundingClientRect()

  return bottom > room.top && top < room.bottom
}

function listDrawnMessages(canvas: Canvas) {
  return canvas.getAllByText('Cup ', { exact: false })
}

// Up from the newest message, by hand.
async function scrollUp(canvas: Canvas, distance: number) {
  const scroller = findScroller(await canvas.findByText('Cup 4999.', EXACT_NO))

  scroller.scrollTop = distance
  await canvas.findByRole('button', TO_LATEST)

  const readMessage = listDrawnMessages(canvas).find(isInSight)

  if (readMessage == null) {
    throw new Error('No message is in sight')
  }

  return readMessage
}

const EXACT_NO = { exact: false }

async function opensAtNewest({ canvas }: PlayStep) {
  // The buttons know nothing before the list told its height.
  await canvas.findByRole('button', TO_FIRST)
  await waitFor(function showsNewest() {
    expect(isInSight(canvas.getByText('Cup 4999.', EXACT_NO))).toBe(true)
  })
  await expect(listDrawnMessages(canvas).length).toBeLessThan(100)
  await expect(canvas.queryByRole('button', TO_LATEST)).toBeNull()
}

export const OpensAtTheNewestOfThousands: Story = { play: opensAtNewest }

export const FollowsTheNewestWhileItIsWritten: Story = {
  async play(step) {
    const { canvas, userEvent } = step

    await opensAtNewest(step)
    await userEvent.click(
      canvas.getByRole('button', { name: 'The newest gets longer' }),
    )

    const scroller = findScroller(canvas.getByText('Cup 4999.', EXACT_NO))

    await waitFor(function showsItsLastWords() {
      const { bottom } = canvas
        .getByText('Cup 4999.', EXACT_NO)
        .getBoundingClientRect()

      expect(bottom).toBeLessThan(scroller.getBoundingClientRect().bottom)
    })
    await expect(canvas.queryByRole('button', TO_LATEST)).toBeNull()

    await userEvent.click(canvas.getByRole('button', { name: 'Noa writes' }))
    await waitFor(function showsNews() {
      expect(isInSight(canvas.getByText('The kiln is hot'))).toBe(true)
    }, LONG_WAY)
  },
}

export const KeepsThePlaceOfAReader: Story = {
  async play({ canvas, userEvent }) {
    const readMessage = await scrollUp(canvas, 1200)
    const topBefore = readTop(readMessage)

    await userEvent.click(canvas.getByRole('button', { name: 'Noa writes' }))
    await waitFor(function staysInPlace() {
      expect(Math.abs(readTop(readMessage) - topBefore)).toBeLessThan(1)
    })

    await userEvent.click(
      canvas.getByRole('button', { name: 'The newest gets longer' }),
    )
    await waitFor(function staysInPlaceAgain() {
      expect(Math.abs(readTop(readMessage) - topBefore)).toBeLessThan(1)
    })

    // Your own message always comes into sight.
    await userEvent.click(canvas.getByRole('button', { name: 'You write' }))
    await waitFor(function showsOwn() {
      expect(isInSight(canvas.getByText('On my way'))).toBe(true)
    }, LONG_WAY)
  },
}

export const GoesDownWithTheButton: Story = {
  async play({ canvas, userEvent }) {
    await scrollUp(canvas, 1200)
    await userEvent.click(canvas.getByRole('button', TO_LATEST))
    await waitFor(function isAtNewest() {
      expect(canvas.queryByRole('button', TO_LATEST)).toBeNull()
      expect(isInSight(canvas.getByText('Cup 4999.', EXACT_NO))).toBe(true)
    }, LONG_WAY)
  },
}

export const GoesToTheFirstMessage: Story = {
  args: { messageCount: 300 },
  async play({ canvas, userEvent }) {
    await userEvent.click(await canvas.findByRole('button', TO_FIRST))
    await waitFor(function isAtFirst() {
      expect(isInSight(canvas.getByText('Cup 0.', EXACT_NO))).toBe(true)
      expect(canvas.queryByRole('button', TO_FIRST)).toBeNull()
    }, LONG_WAY)
  },
}

export const GoesToOneOldMessage: Story = {
  async play({ canvas, userEvent }) {
    await canvas.findByText('Cup 4999.', EXACT_NO)
    await userEvent.click(canvas.getByRole('button', { name: 'Show cup 1200' }))
    await waitFor(function showsCup() {
      expect(isInSight(canvas.getByText('Cup 1200.', EXACT_NO))).toBe(true)
    }, LONG_WAY)
    await expect(listDrawnMessages(canvas).length).toBeLessThan(150)
  },
}

export const KeepsThePlaceWhenOlderOnesLoad: Story = {
  args: { firstMessageIndex: 4970 },
  async play({ canvas, userEvent }) {
    const scroller = findScroller(
      await canvas.findByText('Cup 4999.', EXACT_NO),
    )

    await waitFor(function reachesOldest() {
      scroller.scrollTop = scroller.scrollHeight
      expect(isInSight(canvas.getByText('Cup 4970.', EXACT_NO))).toBe(true)
    }, LONG_WAY)

    const earlierButton = canvas.getByRole('button', {
      name: 'Earlier messages',
    })

    // A browser scrolls to a button that gets the focus, so that comes first.
    earlierButton.focus()

    // The list holds the first message it finds in sight. After this turn of the
    // wheel that is the oldest one, the only one that gets a neighbor above.
    scroller.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 20, bubbles: true, cancelable: true }),
    )
    await waitForTwoFrames()

    const oldestMessage = canvas.getByText('Cup 4970.', EXACT_NO)
    const topBefore = readTop(oldestMessage)

    await userEvent.click(earlierButton)
    await canvas.findByText('Cup 4969.', EXACT_NO)
    await waitFor(function staysInPlace() {
      expect(Math.abs(readTop(oldestMessage) - topBefore)).toBeLessThan(1)
    })
  },
}

function LinkedChat() {
  return (
    <MessageScrollerProvider>
      <MessageScroller entrance="none" style={styles.frame}>
        <MessageScrollerList
          footer={
            <View style={styles.edge}>
              <Button label="Under the newest" />
            </View>
          }
          header={
            <View style={styles.edge}>
              <Button label="Over the oldest" />
            </View>
          }
          itemStyle={styles.item}
          messages={manyMessages.slice(0, 3)}
          renderMessage={function showAsButton({ id }) {
            return <Button label={id} />
          }}
        />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}

// The list is upside down, and the keyboard must not notice. Every browser goes
// by the order on the page, and so does the Tab of this test.
export const TabsFromTheOldestToTheNewest: Story = {
  render: LinkedChat,
  async play({ canvas, userEvent }) {
    const names = [
      'Over the oldest',
      'cup-0',
      'cup-1',
      'cup-2',
      'Under the newest',
    ]
    const buttons = names.map(function findButton(name) {
      return canvas.getByRole('button', { name })
    })
    const tops = buttons.map(readTop)
    const topsFromAbove = tops.toSorted(function putHigherFirst(top, otherTop) {
      return top - otherTop
    })

    await expect(tops).toEqual(topsFromAbove)

    for (const button of buttons) {
      await userEvent.tab()
      await expect(button).toHaveFocus()
    }
  },
}

let drawnTexts: string[] = []

function showCountedMessage(message: ChatMessage) {
  drawnTexts.push(message.text)

  return showMessage(message)
}

// A reply that comes in word by word, as from an assistant.
function StreamedReply() {
  const [reply, setReply] = useState('The kiln')
  const [messages] = useState(manyMessages.slice(0, 200))

  return (
    <MessageScrollerProvider>
      <MessageScroller entrance="none" style={styles.frame}>
        <MessageScrollerList
          itemStyle={styles.item}
          messages={[...messages, { id: 'reply', text: reply, mine: false }]}
          renderMessage={showCountedMessage}
        />
      </MessageScroller>

      <Button
        label="Next word"
        onPress={function addWord() {
          setReply(`${reply} glows`)
        }}
      />
    </MessageScrollerProvider>
  )
}

export const DrawsOnlyTheMessageThatGrows: Story = {
  render: StreamedReply,
  async play({ canvas, userEvent }) {
    await canvas.findByText('Cup 190.', EXACT_NO)
    drawnTexts = []
    await userEvent.click(canvas.getByRole('button', { name: 'Next word' }))
    await canvas.findByText('The kiln glows')

    const drawnAgain = drawnTexts.filter(function wasThereBefore(text) {
      return text.startsWith('Cup 19')
    })

    await expect(drawnTexts).toContain('The kiln glows')
    await expect(drawnAgain).toEqual([])
  },
}

const danielsMessages = Array.from(
  { length: 300 },
  function writeToDaniel(_empty, index): ChatMessage {
    return { id: `parcel-${index}`, text: `Parcel ${index}.`, mine: false }
  },
)

function TwoChats() {
  const [isDanielOpen, setIsDanielOpen] = useState(false)
  let messages = manyMessages

  if (isDanielOpen) {
    messages = danielsMessages
  }

  return (
    <MessageScrollerProvider>
      <MessageScroller entrance="none" style={styles.frame}>
        <MessageScrollerList messages={messages} renderMessage={showMessage} />
        <MessageScrollerButton />
      </MessageScroller>

      <Button
        label="Open Daniel"
        onPress={function openDaniel() {
          setIsDanielOpen(true)
        }}
      />
    </MessageScrollerProvider>
  )
}

export const OpensAnotherChatAtItsNewest: Story = {
  render: TwoChats,
  async play({ canvas, userEvent }) {
    await scrollUp(canvas, 1200)
    await userEvent.click(canvas.getByRole('button', { name: 'Open Daniel' }))
    await waitFor(function showsNewestOfDaniel() {
      expect(isInSight(canvas.getByText('Parcel 299.'))).toBe(true)
      expect(canvas.queryByRole('button', TO_LATEST)).toBeNull()
    })
  },
}

export const ScrollsWithTheKeys: Story = {
  async play(step) {
    const { canvas, userEvent } = step

    await opensAtNewest(step)

    const scroller = findScroller(canvas.getByText('Cup 4999.', EXACT_NO))

    scroller.tabIndex = 0
    scroller.focus()
    await userEvent.keyboard('{PageUp}')
    await canvas.findByRole('button', TO_LATEST)
    await userEvent.keyboard('{End}')
    await waitFor(function isAtNewest() {
      expect(canvas.queryByRole('button', TO_LATEST)).toBeNull()
    })

    // The check after every story looks at the ring of the focus. A wide message
    // half out of sight at the top must not lie over it.
    const wideMessage = canvas.getByText('Cup 4987.', EXACT_NO)
    const wayToTop = readTop(wideMessage) - readTop(scroller)

    scroller.scrollTop -= wayToTop + 20
    await waitFor(function liesOverTheEdge() {
      expect(readTop(wideMessage)).toBeLessThan(readTop(scroller))
    })
  },
}

export const FromRightToLeft: Story = {
  render: function fromRightToLeft(args) {
    return (
      <DirectionProvider direction="rtl">
        <LongChat {...args} />
      </DirectionProvider>
    )
  },
  play: opensAtNewest,
}

export const AShortChatStandsAtTheTop: Story = {
  args: { messageCount: 2 },
  async play({ canvas }) {
    const firstMessage = await canvas.findByText('Cup 0.', EXACT_NO)
    const room = findScroller(firstMessage).getBoundingClientRect()

    await expect(readTop(firstMessage) - room.top).toBeLessThan(40)
    await waitFor(function needsNoButtons() {
      expect(canvas.queryByRole('button', TO_LATEST)).toBeNull()
      expect(canvas.queryByRole('button', TO_FIRST)).toBeNull()
    })
  },
}

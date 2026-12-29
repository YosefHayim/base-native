import type { ReactNode } from 'react'
import type { ReactionCount } from '../chat/reaction-picker-rules'
import type { DrawnPerson } from '../people/people-description'

export type ConversationMessageStatus = 'sending' | 'sent' | 'read' | 'failed'

export interface ConversationMessage {
  id: string
  text: string
  // As it should stand there, such as Today or Mon 4 January.
  day: string
  time: string
  mine?: boolean | undefined
  // Who wrote it. Only a group shows it.
  author?: string | undefined
  authorPhoto?: string | undefined
  // How the author's drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
  // How far your own message got.
  status?: ConversationMessageStatus | undefined
  // The id of the message this one answers.
  answerTo?: string | undefined
  // A picture, a file or a voice note over the words. The words can then be
  // empty.
  attachment?: ReactNode
  // What the attachment is, such as Photo. Stands for a message without words.
  attachmentLabel?: string | undefined
  // The small signs people gave it.
  reactions?: readonly ReactionCount[] | undefined
}

export interface MessageLine {
  kind: 'message'
  key: string
  message: ConversationMessage
  // Neighbors of one person stand close together, like one longer message.
  isFirstOfAuthor: boolean
  isLastOfAuthor: boolean
  isStatusShown: boolean
}

export type ConversationLine =
  | { kind: 'day'; key: string; day: string }
  | { kind: 'unread'; key: string; count: number }
  | MessageLine

export function readMessageWords(message: ConversationMessage) {
  if (message.text == '') {
    return message.attachmentLabel ?? ''
  }

  return message.text
}

export function listConversationLines(
  messages: readonly ConversationMessage[],
  firstUnreadId: string | undefined,
): ConversationLine[] {
  const lines: ConversationLine[] = []

  const newestOwnMessage = messages.findLast(function isOwn(message) {
    return message.mine == true
  })

  for (const [position, message] of messages.entries()) {
    const earlierMessage = messages[position - 1]
    const laterMessage = messages[position + 1]
    const isFirstUnread = message.id == firstUnreadId

    if (message.day != earlierMessage?.day) {
      lines.push({ kind: 'day', key: `day-${message.id}`, day: message.day })
    }

    if (isFirstUnread) {
      const count = messages.length - position

      lines.push({ kind: 'unread', key: 'unread', count })
    }

    const isNextUnread = laterMessage?.id == firstUnreadId

    lines.push({
      kind: 'message',
      key: message.id,
      message,
      isFirstOfAuthor:
        isFirstUnread || isSameAuthor(earlierMessage, message) == false,
      isLastOfAuthor:
        isNextUnread || isSameAuthor(message, laterMessage) == false,
      isStatusShown: isStatusWorthShowing(message, newestOwnMessage),
    })
  }

  return lines
}

function isSameAuthor(
  message: ConversationMessage | undefined,
  neighbor: ConversationMessage | undefined,
) {
  if (message == null || neighbor == null) {
    return false
  }

  if (message.day != neighbor.day) {
    return false
  }

  if (message.mine == true || neighbor.mine == true) {
    return message.mine == neighbor.mine
  }

  return message.author == neighbor.author
}

// Sent under every message says nothing. The newest one speaks for all before
// it, but a message that is stuck always says so itself.
function isStatusWorthShowing(
  message: ConversationMessage,
  newestOwnMessage: ConversationMessage | undefined,
) {
  if (message.mine != true || message.status == null) {
    return false
  }

  if (message.status == 'failed') {
    return true
  }

  return message == newestOwnMessage
}

// All that the place of a message in the list depends on.
export interface PlacedMessage {
  id: string
  mine?: boolean | undefined
}

interface MessagesChange {
  earlier: readonly PlacedMessage[]
  current: readonly PlacedMessage[]
  // Whether the newest message was in sight before the change.
  wasAtNewest: boolean
}

export type ConversationMove = 'toNewest' | 'stay'

// Reading older messages is never interrupted by a new one. What you send
// yourself always comes into sight.
export function pickConversationMove({
  earlier,
  current,
  wasAtNewest,
}: MessagesChange): ConversationMove {
  // The first load opens where it should. Nothing new came in yet.
  if (earlier.length == 0) {
    return 'stay'
  }

  const newestMessage = current.at(-1)
  const hasNewMessage = newestMessage?.id != earlier.at(-1)?.id

  if (hasNewMessage && (wasAtNewest || newestMessage?.mine == true)) {
    return 'toNewest'
  }

  return 'stay'
}

const LINE_STEP = 60
const SHARE_OF_PAGE = 0.9

// How far a key goes towards the older messages. Below zero goes to newer ones.
export function pickKeyScroll(key: string, roomHeight: number) {
  switch (key) {
    case 'ArrowUp':
      return LINE_STEP

    case 'ArrowDown':
      return -LINE_STEP

    case 'PageUp':
      return roomHeight * SHARE_OF_PAGE

    case 'PageDown':
      return -roomHeight * SHARE_OF_PAGE

    case 'Home':
      return Number.MAX_SAFE_INTEGER

    case 'End':
      return -Number.MAX_SAFE_INTEGER

    default:
      return 0
  }
}

// Less than a line over the newest message still counts as being there.
export const CLOSE_TO_NEWEST = 40

interface PhoneReading {
  isAtNewest: boolean
  isMotionReduced: boolean
}

// How a phone holds what is being read in place when something comes in below.
// It also holds the newest message, and would push a new one, or somebody who
// starts writing, out of sight. So near the newest one it goes there itself.
export function pickKeptPlace({ isAtNewest, isMotionReduced }: PhoneReading) {
  // It would glide there. With nothing held, the newest stays in sight anyway.
  if (isMotionReduced && isAtNewest) {
    return undefined
  }

  return { minIndexForVisible: 0, autoscrollToTopThreshold: CLOSE_TO_NEWEST }
}

const MOST_JUMPS = 5

// A phone can't measure where a message ended up. The messages around it are
// drawn after the jump and get their real heights, so the same jump can end
// somewhere else. It is made again until it ends where the last one did.
export function needsAnotherJump(
  earlierEnds: readonly number[],
  scrolled: number,
) {
  const lastEnd = earlierEnds.at(-1)

  if (lastEnd == null) {
    return true
  }

  return earlierEnds.length < MOST_JUMPS && Math.abs(scrolled - lastEnd) > 1
}

export interface ScrollStand {
  // From the newest message up.
  scrolled: number
  // Where the oldest end is.
  farthest: number
}

interface ScrollChange {
  earlier: ScrollStand
  current: ScrollStand
}

// A browser scrolls to whole pixels. Taking each rest for scrolling would let
// the messages creep away.
const ROUNDED_BY_BROWSER = 1

// How far somebody scrolled by hand. The list guesses the height of messages it
// hasn't drawn yet, so it can get shorter. At the oldest end the browser then
// scrolls back with it, and nobody touched anything.
export function countScrolledByHand({ earlier, current }: ScrollChange) {
  const wasAtOldest = earlier.scrolled > earlier.farthest - ROUNDED_BY_BROWSER
  const isHeightNew = earlier.farthest != current.farthest
  const wentBack = current.scrolled < earlier.scrolled

  if (wasAtOldest && isHeightNew && wentBack) {
    return 0
  }

  const pulledTo = Math.min(earlier.scrolled, current.farthest)
  const wayScrolled = current.scrolled - pulledTo

  if (Math.abs(wayScrolled) <= ROUNDED_BY_BROWSER) {
    return 0
  }

  return wayScrolled
}

// The messages an empty screen gets first. One message in a conversation that
// was empty and ready is somebody saying hello. All others were loaded.
export function wereOnlyLoaded(
  messages: readonly ConversationMessage[],
  wasReadable: boolean,
) {
  return wasReadable == false || messages.length > 1
}

// Everything after the newest message that was there first. Older messages that
// load above are not news.
export function listNewsIds(
  messages: readonly ConversationMessage[],
  newestFirstId: string | undefined,
) {
  const newestFirstPosition = messages.findIndex(function isIt({ id }) {
    return id == newestFirstId
  })

  if (newestFirstId != null && newestFirstPosition == -1) {
    return []
  }

  return messages.slice(newestFirstPosition + 1).map(function readId({ id }) {
    return id
  })
}

export function countMessagesAfter(
  messages: readonly PlacedMessage[],
  lastSeenId: string | undefined,
) {
  const lastSeenPosition = messages.findIndex(function isLastSeen(message) {
    return message.id == lastSeenId
  })

  if (lastSeenPosition == -1) {
    return 0
  }

  return messages.length - 1 - lastSeenPosition
}

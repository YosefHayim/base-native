import { describe, expect, test } from 'vitest'

import {
  CLOSE_TO_NEWEST,
  type ConversationMessage,
  countMessagesAfter,
  countScrolledByHand,
  listConversationLines,
  listNewsIds,
  type MessageLine,
  needsAnotherJump,
  pickConversationMove,
  pickKeptPlace,
  pickKeyScroll,
  wereOnlyLoaded,
} from '../conversation-lines'

const question: ConversationMessage = {
  id: 'question',
  text: 'Is the kiln free on Thursday?',
  day: 'Yesterday',
  time: '18:02',
}

const answer: ConversationMessage = {
  id: 'answer',
  text: 'From ten on',
  day: 'Today',
  time: '09:12',
  mine: true,
  status: 'read',
}

const extra: ConversationMessage = {
  id: 'extra',
  text: 'Bring the blue glaze',
  day: 'Today',
  time: '09:13',
  mine: true,
  status: 'sent',
}

const thanks: ConversationMessage = {
  id: 'thanks',
  text: 'I will, thank you',
  day: 'Today',
  time: '09:20',
}

const messages = [question, answer, extra, thanks]

function readMessageLines(
  shownMessages: readonly ConversationMessage[],
  firstUnreadId?: string,
) {
  const lines = listConversationLines(shownMessages, firstUnreadId)

  return lines.filter(function isMessage(line): line is MessageLine {
    return line.kind == 'message'
  })
}

function readKinds(lines: ReturnType<typeof listConversationLines>) {
  return lines.map(function readKind(line) {
    return line.kind
  })
}

describe('the lines of a conversation', function describeLines() {
  test('every new day gets its name once', function namesDays() {
    const lines = listConversationLines(messages, undefined)

    expect(readKinds(lines)).toEqual([
      'day',
      'message',
      'day',
      'message',
      'message',
      'message',
    ])
  })

  test('a line stands before the first unread message and counts them', function marksUnread() {
    const lines = listConversationLines(messages, 'answer')

    expect(lines[3]).toEqual({ kind: 'unread', key: 'unread', count: 3 })
    expect(lines[4]).toMatchObject({ key: 'answer' })
  })

  test('a new day or another person in a group starts a new block', function separates() {
    const [mayaLine, omerLine, laterLine] = readMessageLines([
      { ...question, id: 'maya', author: 'Maya' },
      { ...question, id: 'omer', author: 'Omer' },
      { ...question, id: 'later', author: 'Omer', day: 'Today' },
    ])

    expect(mayaLine).toMatchObject({ isLastOfAuthor: true })
    expect(omerLine).toMatchObject({
      isFirstOfAuthor: true,
      isLastOfAuthor: true,
    })
    expect(laterLine).toMatchObject({ isFirstOfAuthor: true })
  })

  test('messages of one person belong together until someone else writes', function groups() {
    const [, answerLine, extraLine, thanksLine] = readMessageLines(messages)

    expect(answerLine).toMatchObject({
      isFirstOfAuthor: true,
      isLastOfAuthor: false,
    })
    expect(extraLine).toMatchObject({
      isFirstOfAuthor: false,
      isLastOfAuthor: true,
    })
    expect(thanksLine).toMatchObject({ isFirstOfAuthor: true })
  })

  test('only the newest own message says how far it got', function showsOneStatus() {
    const [, answerLine, extraLine] = readMessageLines(messages)

    expect(answerLine).toMatchObject({ isStatusShown: false })
    expect(extraLine).toMatchObject({ isStatusShown: true })
  })

  test('a message that failed always says so, also when later ones went out', function showsFailure() {
    const failedAnswer: ConversationMessage = { ...answer, status: 'failed' }
    const [failedLine] = readMessageLines([failedAnswer, extra])

    expect(failedLine).toMatchObject({ isStatusShown: true })
  })
})

describe('what is read out as new', function describeNews() {
  test('only messages after the newest one that was there first', function findsNews() {
    const newsIds = listNewsIds([question, answer, thanks], answer.id)

    expect(newsIds).toEqual([thanks.id])
  })

  test('older messages that load above are not news', function skipsOlder() {
    const newsIds = listNewsIds([question, answer], answer.id)

    expect(newsIds).toEqual([])
  })

  test('the first message in an empty conversation is news', function hearsHello() {
    const newsIds = listNewsIds([question], undefined)

    expect(newsIds).toEqual([question.id])
    expect(wereOnlyLoaded([question], true)).toBe(false)
  })

  test('messages that were still loading are not news', function knowsLoading() {
    expect(wereOnlyLoaded([question], false)).toBe(true)
    expect(wereOnlyLoaded([question, answer], true)).toBe(true)
  })
})

describe('where the conversation moves', function describeMoves() {
  const earlier = [question, answer]

  test('a new message comes into sight when the newest one was in sight', function follows() {
    const move = pickConversationMove({
      earlier,
      current: [...earlier, thanks],
      wasAtNewest: true,
    })

    expect(move).toBe('toNewest')
  })

  test('someone who reads older messages is left alone', function staysPut() {
    const move = pickConversationMove({
      earlier,
      current: [...earlier, thanks],
      wasAtNewest: false,
    })

    expect(move).toBe('stay')
  })

  test('messages that load after opening leave the place to the first unread one', function opensLate() {
    const move = pickConversationMove({
      earlier: [],
      current: [question, answer, extra],
      wasAtNewest: true,
    })

    expect(move).toBe('stay')
  })

  test('what you send yourself always comes into sight', function showsOwn() {
    const move = pickConversationMove({
      earlier,
      current: [...earlier, extra],
      wasAtNewest: false,
    })

    expect(move).toBe('toNewest')
  })

  test('older messages load above without moving what is being read', function keepsPlace() {
    const move = pickConversationMove({
      earlier: [answer, extra],
      current: [question, answer, extra],
      wasAtNewest: false,
    })

    expect(move).toBe('stay')
  })

  test('the arrow keys go the way they point', function pointsTheWay() {
    const roomHeight = 500

    expect(pickKeyScroll('ArrowUp', roomHeight)).toBeGreaterThan(0)
    expect(pickKeyScroll('ArrowDown', roomHeight)).toBeLessThan(0)
    expect(pickKeyScroll('PageUp', roomHeight)).toBeGreaterThan(60)
    expect(pickKeyScroll('PageUp', roomHeight)).toBeLessThan(roomHeight)
    expect(pickKeyScroll('Tab', roomHeight)).toBe(0)
  })

  test('counts what came in since the newest message was last seen', function counts() {
    expect(countMessagesAfter(messages, 'answer')).toBe(2)
    expect(countMessagesAfter(messages, 'thanks')).toBe(0)
    expect(countMessagesAfter(messages, undefined)).toBe(0)
  })
})

describe('what a phone holds in place', function describeKeptPlace() {
  test('a new message, or somebody who starts writing, comes into sight', function followsNewest() {
    const keptPlace = pickKeptPlace({
      isAtNewest: true,
      isMotionReduced: false,
    })

    expect(keptPlace).toEqual({
      minIndexForVisible: 0,
      autoscrollToTopThreshold: CLOSE_TO_NEWEST,
    })
  })

  test('without movement nothing glides to a new message', function staysStill() {
    const keptPlace = pickKeptPlace({
      isAtNewest: true,
      isMotionReduced: true,
    })

    expect(keptPlace).toBeUndefined()
  })

  test('without movement an older message is still held in place', function holdsOlder() {
    const keptPlace = pickKeptPlace({
      isAtNewest: false,
      isMotionReduced: true,
    })

    expect(keptPlace?.minIndexForVisible).toBe(0)
  })
})

describe('a jump on a phone, where the list guesses heights', function describePhoneJumps() {
  test('jumps again as long as the message still moves', function jumpsAgain() {
    expect(needsAnotherJump([], 4000)).toBe(true)
    expect(needsAnotherJump([4000], 4120)).toBe(true)
  })

  test('stops once the message stays where it is', function stops() {
    expect(needsAnotherJump([4000, 4120], 4120)).toBe(false)
  })

  test('gives up before it would jump forever', function givesUp() {
    expect(needsAnotherJump([1, 200, 400, 600, 800], 1000)).toBe(false)
  })
})

describe('who scrolled', function describeScrolling() {
  const atOldest = { scrolled: 900, farthest: 900 }

  test('a hand that scrolls either way is followed', function followsHand() {
    const inTheMiddle = { scrolled: 400, farthest: 900 }

    const wayUp = countScrolledByHand({
      earlier: inTheMiddle,
      current: { scrolled: 460, farthest: 900 },
    })

    const wayDown = countScrolledByHand({
      earlier: atOldest,
      current: { scrolled: 800, farthest: 900 },
    })

    expect(wayUp).toBe(60)
    expect(wayDown).toBe(-100)
  })

  test('a list that gets shorter at its oldest end is nobody scrolling', function ignoresPull() {
    const wayAfterPull = countScrolledByHand({
      earlier: atOldest,
      current: { scrolled: 850, farthest: 850 },
    })

    const wayAfterPullAndGrowth = countScrolledByHand({
      earlier: atOldest,
      current: { scrolled: 850, farthest: 1400 },
    })

    expect(wayAfterPull).toBe(0)
    expect(wayAfterPullAndGrowth).toBe(0)
  })

  test('near the oldest end only the pulled part is left out', function splitsWay() {
    const wayScrolled = countScrolledByHand({
      earlier: { scrolled: 880, farthest: 900 },
      current: { scrolled: 800, farthest: 850 },
    })

    expect(wayScrolled).toBe(-50)
  })

  test('the rest of a rounded pixel is nobody scrolling', function ignoresRest() {
    const wayScrolled = countScrolledByHand({
      earlier: { scrolled: 400.6, farthest: 900 },
      current: { scrolled: 401, farthest: 1400 },
    })

    expect(wayScrolled).toBe(0)
  })
})

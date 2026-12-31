import { describe, expect, test } from 'vitest'

import {
  arrangeInbox,
  findLongestWaiting,
  type InboxConversation,
} from '../inbox-conversations'
import { limitRowPull, pickSwipeEnd, readRowPull } from '../inbox-swipe'

const noa: InboxConversation = {
  id: 'noa',
  name: 'Noa Levi',
  lastMessage: 'Shall we glaze on Thursday?',
  time: '09:12',
  unreadCount: 2,
}

const studio: InboxConversation = {
  id: 'studio',
  name: 'Studio friends',
  lastMessage: 'The kiln is still warm',
  time: '08:40',
  pinned: true,
}

const daniel: InboxConversation = {
  id: 'daniel',
  name: 'Daniel Roth',
  lastMessage: 'Could you send the invoice?',
  time: 'Mon',
  unreadCount: 1,
}

const shop: InboxConversation = {
  id: 'shop',
  name: 'Clay shop',
  lastMessage: 'New colors are here',
  time: 'Sun',
  unreadCount: 4,
  muted: true,
}

const newestFirst = [noa, studio, daniel, shop]

describe('who waits for an answer', function describeWaiting() {
  test('the oldest unread conversation has waited the longest', function findsOldest() {
    expect(findLongestWaiting(newestFirst)).toBe(daniel)
  })

  test('a muted conversation never counts as waiting', function skipsMuted() {
    expect(findLongestWaiting([studio, shop])).toBeUndefined()
  })
})

describe('what the inbox shows', function describeShown() {
  test('pinned conversations stand apart from the others', function splits() {
    const arranged = arrangeInbox(newestFirst, {
      search: '',
      isUnreadOnly: false,
    })

    expect(arranged.pinnedConversations).toEqual([studio])
    expect(arranged.otherConversations).toEqual([noa, daniel, shop])
  })

  test('searching looks at names and at the last message', function searches() {
    const byName = arrangeInbox(newestFirst, {
      search: ' daniel ',
      isUnreadOnly: false,
    })
    const byMessage = arrangeInbox(newestFirst, {
      search: 'KILN',
      isUnreadOnly: false,
    })

    expect(byName.otherConversations).toEqual([daniel])
    expect(byMessage.pinnedConversations).toEqual([studio])
  })

  test('unread only leaves out what was read, also when it is pinned', function filters() {
    const arranged = arrangeInbox(newestFirst, {
      search: '',
      isUnreadOnly: true,
    })

    expect(arranged.pinnedConversations).toEqual([])
    expect(arranged.otherConversations).toEqual([noa, daniel, shop])
  })
})

describe('pulling a row', function describePull() {
  const row = { buttonsWidth: 152, rowWidth: 390 }

  test('a pull to the left opens the buttons, right to left it is a pull to the right', function mirrors() {
    const leftToRight = readRowPull({
      startPulled: 0,
      movedRight: -100,
      isRightToLeft: false,
    })
    const rightToLeft = readRowPull({
      startPulled: 0,
      movedRight: 100,
      isRightToLeft: true,
    })

    expect(leftToRight).toBe(-100)
    expect(rightToLeft).toBe(-100)
  })

  test('letting go past half of the buttons leaves them open', function staysOpen() {
    expect(pickSwipeEnd({ ...row, pulled: -80, speed: 0 })).toBe('open')
    expect(pickSwipeEnd({ ...row, pulled: -70, speed: 0 })).toBe('closed')
  })

  test('a quick flick decides, however short the way was', function followsFlick() {
    expect(pickSwipeEnd({ ...row, pulled: -30, speed: -0.6 })).toBe('open')
    expect(pickSwipeEnd({ ...row, pulled: -140, speed: 0.6 })).toBe('closed')
  })

  test('only a pull over most of the row archives it at once', function needsFullPull() {
    expect(pickSwipeEnd({ ...row, pulled: -233, speed: -2 })).toBe('open')
    expect(pickSwipeEnd({ ...row, pulled: -234, speed: 0 })).toBe('endAction')
  })

  test('the other way marks it as read once it was pulled far enough', function marksRead() {
    expect(pickSwipeEnd({ ...row, pulled: 71, speed: 2 })).toBe('closed')
    expect(pickSwipeEnd({ ...row, pulled: 72, speed: 0 })).toBe('startAction')
  })

  test('a row does not move towards a side without an action', function staysPut() {
    const nothing = { hasStartAction: false, buttonsWidth: 0, rowWidth: 390 }

    expect(limitRowPull(60, nothing)).toBe(0)
    expect(limitRowPull(-60, nothing)).toBe(0)
  })
})

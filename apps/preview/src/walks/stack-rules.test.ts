import { expect, test } from 'vitest'

import { type StackState, stackRules } from './stack-rules'

interface NamedEntry {
  id: number
  name: string
  replacesId?: number
  startsOver?: boolean
}

const inbox = { id: 1, name: 'inbox' }
const chat = { id: 2, name: 'chat' }
const profile = { id: 3, name: 'profile' }

const onlyInbox: StackState<NamedEntry> = { open: [inbox], leaving: [] }
const chatOverInbox = { open: [inbox, chat], leaving: [] }

test('pressing a row twice opens one screen', function opensOnce() {
  const afterFirstPress = stackRules.openOver(onlyInbox, inbox.id, chat)
  const afterSecondPress = stackRules.openOver(
    afterFirstPress,
    inbox.id,
    profile,
  )

  expect(afterSecondPress.open).toEqual([inbox, chat])
})

test('pressing Back twice goes back one screen', function closesOnce() {
  const threeScreens = { open: [inbox, chat, profile], leaving: [] }
  const afterFirstPress = stackRules.close(threeScreens, profile.id)
  const afterSecondPress = stackRules.close(afterFirstPress, profile.id)

  expect(afterSecondPress.open).toEqual([inbox, chat])
})

test('Back at the first screen does nothing', function staysAtFirst() {
  expect(stackRules.close(onlyInbox, inbox.id)).toBe(onlyInbox)
})

test('a closed screen stays until it has moved out', function leavesSlowly() {
  const closing = stackRules.close(chatOverInbox, chat.id)

  expect(closing).toEqual({ open: [inbox], leaving: [chat] })
  expect(stackRules.finishLeaving(closing, chat.id).leaving).toEqual([])
})

test('Back skips a screen that was replaced', function skipsReplaced() {
  const newMessage = { id: 2, name: 'new message' }
  const newChat = { id: 3, name: 'chat', replacesId: 2 }
  const stack = { open: [inbox, newMessage, newChat], leaving: [] }
  const afterArriving = stackRules.finishArriving<NamedEntry>(stack, newChat.id)

  expect(afterArriving.open).toEqual([inbox, newChat])
})

test('Back never returns behind a screen that started over', function startsOver() {
  const home = { id: 4, name: 'home', startsOver: true }
  const arriving = stackRules.openOver<NamedEntry>(chatOverInbox, chat.id, home)

  expect(stackRules.canGoBack(chatOverInbox)).toBe(true)
  expect(stackRules.canGoBack(arriving)).toBe(false)
  expect(stackRules.close(arriving, home.id)).toBe(arriving)
  expect(stackRules.finishArriving(arriving, home.id).open).toEqual([home])
})

test('what opens after starting over leads back to it', function goesOn() {
  const home = { id: 4, name: 'home', startsOver: true }
  const settings = { id: 5, name: 'settings' }
  const stack = { open: [inbox, home, settings], leaving: [] }
  const afterArriving = stackRules.finishArriving<NamedEntry>(stack, home.id)

  expect(afterArriving.open).toEqual([home, settings])
  expect(stackRules.close(afterArriving, settings.id).open).toEqual([home])
})

import { expect, test } from 'vitest'

import { findMessages, listSharedLinks } from './chat-rules'
import type { ChatMessage } from './messages-data'

function write(id: string, text: string): ChatMessage {
  return { id, text, day: 'Today', time: '09:00' }
}

const messages = [
  write('blue', 'The Blue bowls'),
  write('list', 'Prices: https://touchmade.dev/components and more'),
  write('two', 'http://example.com https://example.org/blue'),
  { ...write('photo', ''), attachmentLabel: 'Photo' },
]

test('the newest found message comes first, whatever its letters are', () => {
  expect(findMessages(messages, ' blue ')).toEqual(['two', 'blue'])
})

test('a photo without words is found by its name', () => {
  expect(findMessages(messages, 'photo')).toEqual(['photo'])
})

test('nothing typed finds nothing', () => {
  expect(findMessages(messages, ' ')).toEqual([])
})

test('every link is listed with its site and its message', () => {
  const links = listSharedLinks(messages)

  expect(
    links.map(function readSite({ site, messageId }) {
      return [site, messageId]
    }),
  ).toEqual([
    ['example.org', 'two'],
    ['example.com', 'two'],
    ['touchmade.dev', 'list'],
  ])
})

test('words that only look like a link are left alone', () => {
  expect(
    listSharedLinks([write('a', 'https:// is how a link starts')]),
  ).toEqual([])
})

import { describe, expect, it } from 'vitest'

import {
  type ChatFile,
  type ChatFileStatus,
  canSendMessage,
  isSendKey,
} from './chat-input'

const EMPTY_DRAFT = { text: '', files: [], busy: false, disabled: false }
const WRITTEN_DRAFT = { ...EMPTY_DRAFT, text: 'The van is late' }

function createFile(status: ChatFileStatus): ChatFile {
  return {
    id: status,
    name: 'piano.jpg',
    kind: 'jpg',
    description: '1.8 MB',
    status,
  }
}

describe('when a message can be sent', function describeSending() {
  it('sends a message with words', function sendsWords() {
    expect(canSendMessage(WRITTEN_DRAFT)).toBe(true)
  })

  it('never sends an empty message', function keepsEmpty() {
    expect(canSendMessage(EMPTY_DRAFT)).toBe(false)
  })

  it('never sends only spaces and new lines', function keepsSpaces() {
    expect(canSendMessage({ ...EMPTY_DRAFT, text: ' \n ' })).toBe(false)
  })

  it('sends files without any words', function sendsFiles() {
    const files = [createFile('complete')]

    expect(canSendMessage({ ...EMPTY_DRAFT, files })).toBe(true)
  })

  it('waits for a file that is still uploading', function waitsForUpload() {
    const files = [createFile('complete'), createFile('uploading')]

    expect(canSendMessage({ ...WRITTEN_DRAFT, files })).toBe(false)
  })

  it('waits until a failed file is removed', function waitsForFailed() {
    const files = [createFile('failed')]

    expect(canSendMessage({ ...WRITTEN_DRAFT, files })).toBe(false)
  })

  it('sends nothing while an answer is coming', function waitsForAnswer() {
    expect(canSendMessage({ ...WRITTEN_DRAFT, busy: true })).toBe(false)
  })

  it('sends nothing from a closed chat', function keepsDisabled() {
    expect(canSendMessage({ ...WRITTEN_DRAFT, disabled: true })).toBe(false)
  })
})

describe('which key sends', function describeKeys() {
  it('sends with Enter', function sendsWithEnter() {
    expect(isSendKey({ key: 'Enter' })).toBe(true)
  })

  it('starts a new line with Shift and Enter', function startsLine() {
    expect(isSendKey({ key: 'Enter', shiftKey: true })).toBe(false)
  })

  it('does not send while a word is being composed', function composes() {
    expect(isSendKey({ key: 'Enter', isComposing: true })).toBe(false)
  })

  it('does not send a composed word in Safari', function composesInSafari() {
    expect(isSendKey({ key: 'Enter', keyCode: 229 })).toBe(false)
  })

  it('does not send with any other key', function typesLetters() {
    expect(isSendKey({ key: 'a' })).toBe(false)
  })
})

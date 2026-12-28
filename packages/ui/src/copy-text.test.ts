import { afterEach, describe, expect, test, vi } from 'vitest'

import { copyText } from './copy-text'

function removeStandIns() {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
}

// A refused copy is written to the console, which would hide real problems here.
function muteConsole() {
  vi.spyOn(console, 'error').mockImplementation(function ignore() {})
}

async function refuseToCopy() {
  throw new Error('The browser refused to copy')
}

async function copiesToTheBrowserClipboard() {
  const writtenTexts: string[] = []

  async function writeText(text: string) {
    writtenTexts.push(text)
  }

  vi.stubGlobal('navigator', { clipboard: { writeText } })

  const didCopy = await copyText('pnpm dev')

  expect(didCopy).toBe(true)
  expect(writtenTexts).toEqual(['pnpm dev'])
}

async function usesTheHandlerWithoutAClipboard() {
  const handledTexts: string[] = []

  vi.stubGlobal('navigator', {})

  const didCopy = await copyText('pnpm dev', function keepText(text) {
    handledTexts.push(text)
  })

  expect(didCopy).toBe(true)
  expect(handledTexts).toEqual(['pnpm dev'])
}

async function usesTheHandlerWhenTheBrowserRefuses() {
  const handledTexts: string[] = []

  muteConsole()
  vi.stubGlobal('navigator', { clipboard: { writeText: refuseToCopy } })

  const didCopy = await copyText('pnpm dev', function keepText(text) {
    handledTexts.push(text)
  })

  expect(didCopy).toBe(true)
  expect(handledTexts).toEqual(['pnpm dev'])
}

async function reportsNothingCopied() {
  vi.stubGlobal('navigator', {})

  const didCopy = await copyText('pnpm dev')

  expect(didCopy).toBe(false)
}

async function reportsAHandlerThatFailed() {
  muteConsole()
  vi.stubGlobal('navigator', {})

  const didCopy = await copyText('pnpm dev', refuseToCopy)

  expect(didCopy).toBe(false)
}

async function believesAHandlerThatCopiedNothing() {
  vi.stubGlobal('navigator', {})

  const didCopy = await copyText('pnpm dev', async function copiesNothing() {
    return false
  })

  expect(didCopy).toBe(false)
}

describe('copyText', function describeCopyText() {
  afterEach(removeStandIns)

  test(
    'does not report a copy when the handler says it copied nothing',
    believesAHandlerThatCopiedNothing,
  )
  test('copies to the browser clipboard', copiesToTheBrowserClipboard)
  test(
    'uses the handler when there is no clipboard',
    usesTheHandlerWithoutAClipboard,
  )
  test(
    'uses the handler when the browser refuses',
    usesTheHandlerWhenTheBrowserRefuses,
  )
  test('does not report a copy when nothing happened', reportsNothingCopied)
  test(
    'does not report a copy when the handler fails',
    reportsAHandlerThatFailed,
  )
})

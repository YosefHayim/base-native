import { afterEach, describe, expect, test, vi } from 'vitest'

import { copyCode } from './code-block'

function removeStandIns() {
  vi.unstubAllGlobals()
}

async function copiesToTheBrowserClipboard() {
  const writtenCodes: string[] = []

  async function writeText(code: string) {
    writtenCodes.push(code)
  }

  vi.stubGlobal('navigator', { clipboard: { writeText } })

  const didCopy = await copyCode('pnpm dev')

  expect(didCopy).toBe(true)
  expect(writtenCodes).toEqual(['pnpm dev'])
}

async function usesTheHandlerWithoutAClipboard() {
  const handledCodes: string[] = []

  vi.stubGlobal('navigator', {})

  const didCopy = await copyCode('pnpm dev', function keepCode(code) {
    handledCodes.push(code)
  })

  expect(didCopy).toBe(true)
  expect(handledCodes).toEqual(['pnpm dev'])
}

async function reportsNothingCopied() {
  vi.stubGlobal('navigator', {})

  const didCopy = await copyCode('pnpm dev')

  expect(didCopy).toBe(false)
}

describe('copyCode', function describeCopyCode() {
  afterEach(removeStandIns)

  test('copies to the browser clipboard', copiesToTheBrowserClipboard)
  test(
    'uses the handler when there is no clipboard',
    usesTheHandlerWithoutAClipboard,
  )
  test('does not report a copy when nothing happened', reportsNothingCopied)
})

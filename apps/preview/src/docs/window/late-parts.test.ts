import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { createLateParts } from './late-parts'

function Part() {
  return null
}

function OtherPart() {
  return null
}

function describeLateParts() {
  beforeEach(function openWindow() {
    vi.stubGlobal('window', new EventTarget())
    vi.spyOn(console, 'error').mockImplementation(function stayQuiet() {})
  })

  afterEach(function closeWindow() {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  test.each(['online', 'pointerdown', 'keydown'])(
    'a lost part is asked for again after %s, and not before',
    async function asksAgain(sign) {
      const loadPart = vi
        .fn<() => Promise<typeof Part>>()
        .mockRejectedValueOnce(new Error('The line is gone.'))
        .mockResolvedValue(Part)
      const parts = createLateParts<'list'>(loadPart)
      const listPart = parts.loadUntilThere('list')

      await vi.waitFor(function isLost() {
        expect(console.error).toHaveBeenCalledOnce()
      })
      expect(loadPart).toHaveBeenCalledOnce()

      window.dispatchEvent(new Event(sign))

      expect(await listPart).toBe(Part)
      expect(loadPart).toHaveBeenCalledTimes(2)
      expect(parts.find('list')).toBe(Part)
    },
  )

  test('every try that fails waits for the next sign', async function waitsEachTime() {
    const loadPart = vi
      .fn<() => Promise<typeof Part>>()
      .mockRejectedValue(new Error('The line is gone.'))
    const parts = createLateParts<'list'>(loadPart)

    parts.loadUntilThere('list')

    for (const tries of [1, 2, 3]) {
      await vi.waitFor(function isLostAgain() {
        expect(console.error).toHaveBeenCalledTimes(tries)
      })
      expect(loadPart).toHaveBeenCalledTimes(tries)
      window.dispatchEvent(new Event('online'))
    }
  })

  test('two places that wait for one part load it once', async function loadsOnce() {
    const loadPart = vi.fn<() => Promise<typeof Part>>().mockResolvedValue(Part)
    const parts = createLateParts<'list'>(loadPart)
    const firstWait = parts.loadUntilThere('list')

    // React needs the same promise every time it draws the place again.
    expect(parts.loadUntilThere('list')).toBe(firstWait)
    await firstWait
    expect(loadPart).toHaveBeenCalledOnce()
  })

  test('a part that was built is never asked for', function findsBuiltPart() {
    const loadPart = vi.fn<() => Promise<typeof Part>>()
    const parts = createLateParts<'list'>(loadPart)

    parts.addAll({ list: OtherPart })

    expect(parts.find('list')).toBe(OtherPart)
    // React reads this, so the place is drawn at once.
    expect(parts.loadUntilThere('list')).toMatchObject({
      status: 'fulfilled',
      value: OtherPart,
    })
    expect(loadPart).not.toHaveBeenCalled()
  })
}

describe('a part of a page that is a script of its own', describeLateParts)

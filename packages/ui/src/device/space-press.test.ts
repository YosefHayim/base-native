import { expect, test, vi } from 'vitest'

import { pressBySpace } from './space-press'

interface PressedKey {
  role: string
  key?: string
  tagName?: string
  isDisabled?: boolean
  isHeld?: boolean
  isAlreadyUsed?: boolean
}

function pressKey({
  role,
  key = ' ',
  tagName = 'DIV',
  isDisabled = false,
  isHeld = false,
  isAlreadyUsed = false,
}: PressedKey) {
  const click = vi.fn()
  const preventDefault = vi.fn()
  const attributes: Record<string, string> = {
    role,
    'aria-disabled': String(isDisabled),
  }

  pressBySpace({
    key,
    repeat: isHeld,
    defaultPrevented: isAlreadyUsed,
    preventDefault,
    target: {
      tagName,
      click,
      getAttribute: function readAttribute(name: string) {
        return attributes[name] ?? null
      },
    },
  })

  return { pressCount: click.mock.calls.length, preventDefault }
}

test.each(['switch', 'checkbox', 'radio', 'tab'])(
  'space presses a %s and keeps the page still',
  function pressesChoice(role) {
    const { pressCount, preventDefault } = pressKey({ role })

    expect(pressCount).toBe(1)
    expect(preventDefault).toHaveBeenCalled()
  },
)

test('space that was already used does not press a second time', function pressesOnce() {
  const { pressCount } = pressKey({ role: 'switch', isAlreadyUsed: true })

  expect(pressCount).toBe(0)
})

test('a held space presses only once', function ignoresHeldKey() {
  const { pressCount } = pressKey({ role: 'checkbox', isHeld: true })

  expect(pressCount).toBe(0)
})

test('space leaves a disabled choice alone', function ignoresDisabled() {
  const { pressCount } = pressKey({ role: 'radio', isDisabled: true })

  expect(pressCount).toBe(0)
})

test('space is left to the browser on its own controls and on other parts', function leavesOthers() {
  expect(pressKey({ role: 'checkbox', tagName: 'INPUT' }).pressCount).toBe(0)
  expect(pressKey({ role: 'link' }).pressCount).toBe(0)
  expect(pressKey({ role: 'switch', key: 'a' }).pressCount).toBe(0)
})

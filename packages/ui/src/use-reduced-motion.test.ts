import { beforeEach, describe, expect, test, vi } from 'vitest'

import { pickMotionMilliseconds } from './use-reduced-motion'

const phone = {
  isReduced: false,
  questionCount: 0,
  sendChange(_isReduced: boolean) {},
}

vi.mock('react-native', function createPhone() {
  return {
    AccessibilityInfo: {
      addEventListener(
        _eventName: string,
        listener: (isReduced: boolean) => void,
      ) {
        phone.sendChange = listener
      },
      isReduceMotionEnabled() {
        phone.questionCount += 1

        return Promise.resolve(phone.isReduced)
      },
    },
  }
})

function ignoreUpdate() {}

async function openAppWithSetting(isReduced: boolean) {
  phone.isReduced = isReduced
  phone.questionCount = 0
  vi.resetModules()

  return import('./use-reduced-motion')
}

async function readsThePhoneSetting() {
  const motion = await openAppWithSetting(true)

  await new Promise<void>(function waitForAnswer(resolve) {
    motion.followReducedMotion(resolve)
  })

  expect(motion.readReducedMotion()).toBe(true)
}

async function followsAChangeWhileOpen() {
  const motion = await openAppWithSetting(false)
  const updateScreen = vi.fn()

  motion.followReducedMotion(updateScreen)
  phone.sendChange(true)

  expect(motion.readReducedMotion()).toBe(true)
  expect(updateScreen).toHaveBeenCalledTimes(1)
}

async function stopsTellingARemovedControl() {
  const motion = await openAppWithSetting(false)
  const updateScreen = vi.fn()
  const stopFollowing = motion.followReducedMotion(updateScreen)

  stopFollowing()
  phone.sendChange(true)

  expect(updateScreen).not.toHaveBeenCalled()
}

async function asksThePhoneOnce() {
  const motion = await openAppWithSetting(false)

  motion.followReducedMotion(ignoreUpdate)
  motion.followReducedMotion(ignoreUpdate)
  motion.followReducedMotion(ignoreUpdate)

  expect(phone.questionCount).toBe(1)
}

function movesInNoTime() {
  expect(pickMotionMilliseconds(true, 200)).toBe(0)
  expect(pickMotionMilliseconds(false, 200)).toBe(200)
}

describe('reduced motion', function describeReducedMotion() {
  beforeEach(function forgetPhone() {
    phone.sendChange = ignoreUpdate
  })

  test('reads what the person chose on the phone', readsThePhoneSetting)
  test('follows a change while the app is open', followsAChangeWhileOpen)
  test('a removed control is not told any more', stopsTellingARemovedControl)
  test('many controls ask the phone only once', asksThePhoneOnce)
  test('a move takes no time with reduced motion', movesInNoTime)
})

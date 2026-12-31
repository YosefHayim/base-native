import { createElement, isValidElement, type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { holdBackPresses, readStyleLeft } from './thumb-menu-page-events'

const phoneLanguage = vi.hoisted(function chooseEnglish() {
  return { isRTL: false }
})

vi.mock('react-native', async function readPhoneLanguage(importOriginal) {
  const reactNative = await importOriginal<object>()

  function getConstants() {
    return phoneLanguage
  }

  return { ...reactNative, I18nManager: { getConstants } }
})

interface PhotoProps {
  onPress?: () => void
}

function Photo(_props: PhotoProps) {
  return null
}

function pressChild(children: ReactNode) {
  if (isValidElement<PhotoProps>(children)) {
    children.props.onPress?.()
  }
}

describe('thumb menu on a phone', function phoneRules() {
  it('opens the photo on a tap, not after a hold', function tapOrHold() {
    const openPhoto = vi.fn()
    const openedByThisPress = { current: false }
    const photo = createElement(Photo, { onPress: openPhoto })
    const [heldPhoto] = holdBackPresses([photo], openedByThisPress) ?? []

    pressChild(heldPhoto)
    expect(openPhoto).toHaveBeenCalledTimes(1)

    openedByThisPress.current = true
    pressChild(heldPhoto)
    expect(openPhoto).toHaveBeenCalledTimes(1)
  })

  it('stays under the finger on a phone in Hebrew', function inHebrew() {
    const disc = { left: 20, width: 52, screenWidth: 390 }

    expect(readStyleLeft(disc)).toBe(20)

    phoneLanguage.isRTL = true
    expect(readStyleLeft(disc)).toBe(318)
  })
})

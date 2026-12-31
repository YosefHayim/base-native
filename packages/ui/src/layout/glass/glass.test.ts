import { describe, expect, it } from 'vitest'

import { readContrast } from '../../design/brand-colors'
import { defaultDesign } from '../../design/design/design'
import { pickTintOpacity, READABLE_TINT } from './tint'

function mixChannel(tintChannel: number, behindChannel: number): string {
  const mixed =
    tintChannel * READABLE_TINT + behindChannel * (1 - READABLE_TINT)

  return Math.round(mixed).toString(16).padStart(2, '0')
}

function layTintOver(tintColor: string, behindChannel: number): string {
  const channels = [1, 3, 5].map(function mixAt(place) {
    const tintChannel = Number(`0x${tintColor.slice(place, place + 2)}`)

    return mixChannel(tintChannel, behindChannel)
  })

  return `#${channels.join('')}`
}

describe('glass', function describeGlass() {
  it('keeps words readable on an all black and an all white picture', function readable() {
    for (const { background, foreground } of [
      defaultDesign.light,
      defaultDesign.dark,
    ]) {
      const onBlack = layTintOver(background, 0)
      const onWhite = layTintOver(background, 255)

      expect(readContrast(foreground, onBlack)).toBeGreaterThanOrEqual(4.5)
      expect(readContrast(foreground, onWhite)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('keeps gray words readable when it is solid', function readableGray() {
    const solidOpacity = pickTintOpacity({
      variant: 'solid',
      hasBlur: true,
      isTransparencyReduced: false,
    })

    expect(solidOpacity).toBe(1)

    for (const { background, mutedForeground } of [
      defaultDesign.light,
      defaultDesign.dark,
    ]) {
      const contrast = readContrast(mutedForeground, background)

      expect(contrast).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('is solid when the phone asks for less transparency', function solid() {
    const opacity = pickTintOpacity({
      variant: 'clear',
      hasBlur: true,
      isTransparencyReduced: true,
    })

    expect(opacity).toBe(1)
  })

  it('covers more when nothing blurs what is behind it', function withoutBlur() {
    const request = { variant: 'clear', isTransparencyReduced: false } as const
    const blurred = pickTintOpacity({ ...request, hasBlur: true })
    const sharp = pickTintOpacity({ ...request, hasBlur: false })

    expect(sharp).toBeGreaterThan(READABLE_TINT)
    expect(blurred).toBeLessThan(READABLE_TINT)
  })
})

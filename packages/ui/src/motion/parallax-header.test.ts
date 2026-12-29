import { describe, expect, it } from 'vitest'

import {
  describePictureMove,
  readMeltDistance,
  resistHeaderPull,
} from './parallax-header-moves'

describe('parallax header', function describeParallaxHeader() {
  it('has melted when the picture is as high as the bar', function melted() {
    expect(readMeltDistance({ height: 320, barHeight: 56 })).toBe(264)
  })

  it('still melts when the picture is lower than the bar', function lowPicture() {
    expect(readMeltDistance({ height: 40, barHeight: 56 })).toBe(1)
  })

  it('keeps the top of a pulled picture at the edge', function pulled() {
    const height = 300
    const { pulledPlaces, sizes } = describePictureMove({
      height,
      isMotionReduced: false,
    })
    const [place = 0] = pulledPlaces
    const [size = 1] = sizes

    // Pulled by its own height, the page has moved it down by 300.
    const top = height + place + height / 2 - (height * size) / 2

    expect(top).toBe(0)
  })

  it('moves with the page when the phone asks for less motion', function calm() {
    const { pulledPlaces, sizes, trailingPlaces } = describePictureMove({
      height: 300,
      isMotionReduced: true,
    })

    expect(pulledPlaces).toEqual([0, 0, 0])
    expect(sizes).toEqual([1, 1, 1])
    expect(trailingPlaces).toEqual([0, 0, 0])
  })

  it('gives less the further it is pulled, and never follows a push up', function resists() {
    const firstPull = resistHeaderPull(60)
    const secondPull = resistHeaderPull(120) - firstPull

    expect(secondPull).toBeLessThan(firstPull)
    expect(resistHeaderPull(5000)).toBeLessThanOrEqual(160)
    expect(resistHeaderPull(-40)).toBe(0)
  })
})

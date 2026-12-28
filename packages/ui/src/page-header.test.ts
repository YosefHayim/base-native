import { describe, expect, it } from 'vitest'

import {
  describePictureJourney,
  hasRoomForPicture,
  isSeated,
  readLeavingDistance,
} from './page-header-seats'

const barHeight = 52

const picture = { start: 20, top: 60, width: 350, height: 220 }

describe('page header', function describePageHeader() {
  it('seats the picture when its place has left the page', function seatsPicture() {
    const journey = describePictureJourney({
      picture,
      titleEnd: 340,
      barHeight,
      seatStart: 52,
      seatTop: 10,
    })

    expect(journey.distance).toBe(228)
    expect(picture.top + journey.moveDown).toBe(10)
    expect(picture.start + journey.moveTowardsEnd).toBe(52)
    expect(picture.height * journey.smallestScale).toBeCloseTo(28)
  })

  it('never lets the shrinking picture cover the words under it', function keepsClear() {
    const { distance, moveDown, smallestScale } = describePictureJourney({
      picture,
      titleEnd: 340,
      barHeight,
      seatStart: 52,
      seatTop: 10,
    })
    const wordsTop = picture.top + picture.height + 20

    for (const share of [0, 0.25, 0.5, 0.75, 1]) {
      const height = picture.height * (1 - share * (1 - smallestScale))
      const pictureEnd = picture.top + moveDown * share + height

      expect(pictureEnd).toBeLessThan(wordsTop - distance * share)
    }
  })

  it('seats a picture beside the title before the title arrives', function hurries() {
    const { distance } = describePictureJourney({
      picture,
      titleEnd: 160,
      barHeight,
      seatStart: 52,
      seatTop: 10,
    })

    expect(distance).toBe(readLeavingDistance(160, barHeight))
  })

  it('leaves the picture out of a bar where the title would be cut', function leavesOut() {
    const barWithEverything = { titleStart: 117, titleEndGap: 85 }

    expect(hasRoomForPicture({ ...barWithEverything, frameWidth: 390 })).toBe(
      true,
    )
    expect(hasRoomForPicture({ ...barWithEverything, frameWidth: 246 })).toBe(
      false,
    )
  })

  it('hands a press to the bar only after the large one is gone', function hands() {
    const leavingDistance = 300

    expect(isSeated(0, leavingDistance)).toBe(false)
    expect(isSeated(280, leavingDistance)).toBe(false)
    expect(isSeated(300, leavingDistance)).toBe(true)
  })

  it('starts with an empty bar when a title is higher than the bar', function lowTitle() {
    const leavingDistance = readLeavingDistance(40, barHeight)

    expect(isSeated(0, leavingDistance)).toBe(false)
    expect(isSeated(1, leavingDistance)).toBe(true)
  })
})

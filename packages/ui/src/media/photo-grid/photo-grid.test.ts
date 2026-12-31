import { describe, expect, it } from 'vitest'

import {
  isWholeDayChosen,
  pickSweepScroll,
  sweepPhotos,
  toggleDay,
} from './photo-grid-choice'
import {
  DAY_HEIGHT,
  findDayAt,
  findNearestPhoto,
  listPhotosInWindow,
  type PhotoGridPhoto,
  placePhotos,
  walkPhotos,
} from './photo-grid-places'
import {
  pickNextColumns,
  planZoom,
  readZoomShare,
  resistGrowth,
} from './photo-grid-zoom'

function createDay(day: string, count: number): PhotoGridPhoto[] {
  return Array.from({ length: count }, function createPhoto(_nothing, index) {
    return { id: `${day} ${index}`, label: `Photo ${index}`, day }
  })
}

const twoDays = [...createDay('Friday', 4), ...createDay('Saturday', 5)]

// Three columns of 100 with a gap of 2.
const layout = placePhotos({ photos: twoDays, columns: 3, width: 304 })

describe('where photos stand', function describePlaces() {
  it('starts every day on a new row under its header', function startNewRow() {
    const firstOfSaturday = layout.photos[4]
    const dayWords = layout.days.map(function readWords(day) {
      return day.words
    })

    expect(firstOfSaturday?.left).toBe(0)
    expect(dayWords).toEqual(['Friday', 'Saturday'])
    expect(firstOfSaturday?.top).toBe((layout.days[1]?.top ?? 0) + DAY_HEIGHT)
  })

  it('has no headers when photos have no day', function skipHeaders() {
    const plain = placePhotos({
      photos: [
        { id: 'one', label: 'One' },
        { id: 'two', label: 'Two' },
      ],
      columns: 3,
      width: 304,
    })

    expect(plain.days).toHaveLength(0)
    expect(plain.height).toBe(100)
  })

  it('never draws an empty header for a photo without a day', function skipEmptyHeader() {
    const mixed = placePhotos({
      photos: [
        { id: 'one', label: 'One', day: 'Friday' },
        { id: 'two', label: 'Two' },
      ],
      columns: 3,
      width: 304,
    })

    expect(mixed.days).toHaveLength(1)
  })

  it('draws only the photos near the window, out of thousands', function drawFew() {
    const many = placePhotos({
      photos: createDay('Friday', 5000),
      columns: 3,
      width: 304,
    })
    const drawn = listPhotosInWindow(many, { top: 20000, bottom: 20600 })

    expect(drawn.length).toBeGreaterThan(15)
    expect(drawn.length).toBeLessThan(30)
  })

  it('names a day only once its own header has scrolled away', function nameDay() {
    expect(findDayAt(layout.days, 0)).toBeUndefined()
    expect(findDayAt(layout.days, 60)?.words).toBe('Friday')
    expect(findDayAt(layout.days, 300)?.words).toBe('Saturday')
  })

  it('keeps the column when the arrows go to another day', function keepColumn() {
    expect(walkPhotos(layout, 0, 'ArrowDown')).toBe(3)
    expect(walkPhotos(layout, 3, 'ArrowDown')).toBe(4)
    expect(walkPhotos(layout, 5, 'ArrowUp')).toBe(3)
    expect(walkPhotos(layout, 8, 'ArrowRight')).toBe(8)
  })
})

describe('sliding over photos', function describeSweep() {
  const photoIds = ['a', 'b', 'c', 'd', 'e']

  it('chooses everything between the first and the last photo', function chooseAll() {
    const chosen = sweepPhotos({
      photoIds,
      chosenBefore: ['a'],
      fromIndex: 1,
      toIndex: 3,
    })

    expect(chosen).toEqual(['a', 'b', 'c', 'd'])
  })

  it('frees photos again when the finger slides back', function slideBack() {
    const chosen = sweepPhotos({
      photoIds,
      chosenBefore: ['e'],
      fromIndex: 3,
      toIndex: 2,
    })

    expect(chosen).toEqual(['e', 'c', 'd'])
  })

  it('lets go of photos when it starts on a chosen one', function letGo() {
    const chosen = sweepPhotos({
      photoIds,
      chosenBefore: ['b', 'c', 'e'],
      fromIndex: 2,
      toIndex: 0,
    })

    expect(chosen).toEqual(['e'])
  })

  it('scrolls faster the nearer the finger is to the edge', function scrollFaster() {
    expect(pickSweepScroll(300, 600)).toBe(0)
    expect(pickSweepScroll(590, 600)).toBeGreaterThan(pickSweepScroll(560, 600))
    expect(pickSweepScroll(10, 600)).toBeLessThan(0)
  })
})

describe('a whole day', function describeDay() {
  it('completes a day that is chosen in part', function completeDay() {
    expect(toggleDay(['a', 'z'], ['a', 'b'])).toEqual(['a', 'z', 'b'])
  })

  it('lets go of a day only when all of it is chosen', function freeDay() {
    expect(isWholeDayChosen(['a', 'b', 'z'], ['a', 'b'])).toBe(true)
    expect(toggleDay(['a', 'b', 'z'], ['a', 'b'])).toEqual(['z'])
  })
})

describe('a pinch', function describePinch() {
  const further = placePhotos({ photos: twoDays, columns: 5, width: 304 })

  function readScreenPlace(
    move: ReturnType<typeof planZoom>['leaving'],
    moment: 0 | 1,
  ) {
    return {
      x: move.origin.x + move.across[moment],
      y: move.origin.y + move.down[moment],
    }
  }

  const zoom = planZoom({
    from: layout,
    to: further,
    anchorIndex: 5,
    scrolledBy: 120,
    windowHeight: 100,
  })

  it('keeps the photo under the fingers on one spot in both grids', function keepAnchor() {
    for (const moment of [0, 1] as const) {
      const leavingPlace = readScreenPlace(zoom.leaving, moment)
      const arrivingPlace = readScreenPlace(zoom.arriving, moment)

      expect(arrivingPlace.x).toBeCloseTo(leavingPlace.x)
      expect(arrivingPlace.y).toBeCloseTo(leavingPlace.y)
      expect(zoom.arriving.scale[moment] * further.side).toBeCloseTo(
        zoom.leaving.scale[moment] * layout.side,
      )
    }
  })

  it('ends where the new grid stands once the list has scrolled', function landExactly() {
    expect(zoom.arriving.across[1]).toBe(0)
    expect(zoom.arriving.down[1]).toBe(120 - zoom.scrolledBy)
    expect(zoom.arriving.scale[1]).toBe(1)
  })

  it('never scrolls past the first or the last photo', function stayInside() {
    const atTheTop = planZoom({
      from: layout,
      to: further,
      anchorIndex: 0,
      scrolledBy: 0,
      windowHeight: 1000,
    })

    expect(atTheTop.scrolledBy).toBe(0)
  })

  it('goes to the next number of columns and stops at the last', function stepColumns() {
    expect(pickNextColumns(8, [2, 3, 5, 8], 'closer')).toBe(5)
    expect(pickNextColumns(2, [2, 3, 5, 8], 'further')).toBe(3)
    expect(pickNextColumns(2, [2, 3, 5], 'closer')).toBeUndefined()
    expect(pickNextColumns(4, [2, 3, 5], 'further')).toBe(5)
  })

  it('has arrived when a photo is as large as in the next grid', function measureShare() {
    expect(readZoomShare(1, 100, 60)).toBe(0)
    expect(readZoomShare(0.8, 100, 60)).toBeCloseTo(0.5)
    expect(readZoomShare(0.6, 100, 60)).toBe(1)
    expect(readZoomShare(1.3, 100, 60)).toBe(0)
  })

  it('gives only a little past the last choice', function resist() {
    expect(resistGrowth(1)).toBe(1)
    expect(resistGrowth(2)).toBeLessThan(1.15)
    expect(resistGrowth(0.5)).toBeGreaterThan(0.85)
  })
})

describe('the photo under the fingers', function describeAnchor() {
  it('is the nearest one, also between two photos', function findNearest() {
    const nearest = findNearestPhoto(layout, { x: 260, y: DAY_HEIGHT + 40 })

    expect(nearest?.index).toBe(2)
  })
})

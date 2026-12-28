import type { ViewInstance } from 'react-native'
import { beforeEach, describe, expect, test } from 'vitest'

import {
  createFlights,
  type Flight,
  type ShownPicture,
} from './flying-picture-flights'
import type { PicturePlace } from './flying-picture-way'

const PHONE: PicturePlace = { left: 0, top: 0, width: 400, height: 800 }
const ROW: PicturePlace = { left: 20, top: 300, width: 50, height: 50 }
const PAGE: PicturePlace = { left: 100, top: 100, width: 100, height: 100 }

// Only what a flight asks of a view.
function standAt({ left, top, width, height }: PicturePlace): ViewInstance {
  const view: Partial<ViewInstance> = {
    measureInWindow(tell) {
      tell(left, top, width, height)
    },
    measureLayout(_room, tell) {
      tell(left, top, width, height)
    },
  }

  return view as ViewInstance
}

interface TestPicture extends ShownPicture {
  isInFront: boolean
  isHidden: boolean
}

function drawPicture(
  name: string,
  place: PicturePlace,
  isInFront: boolean,
): TestPicture {
  const picture: TestPicture = {
    id: 'noa',
    side: place.width,
    view: { current: standAt(place) },
    screen: null,
    isInFront,
    isHidden: false,
    readDrawing() {
      return name
    },
    readIsInFront() {
      return picture.isInFront
    },
    setIsHidden(isHidden) {
      picture.isHidden = isHidden
    },
  }

  return picture
}

describe('a picture between two screens', () => {
  let flight: Flight | null = null
  let flights: ReturnType<typeof createFlights>
  let row: TestPicture
  let page: TestPicture
  let leaveRow: () => void
  let leavePage: () => void

  async function look(front: 'row' | 'page' | 'neither') {
    row.isInFront = front == 'row'
    page.isInFront = front == 'page'
    flights.noticeFront()
    await Promise.resolve()
  }

  beforeEach(async function openTheList() {
    flight = null
    flights = createFlights(function followFlight(nextFlight) {
      flight = nextFlight
    })
    flights.setRoom(standAt(PHONE))
    row = drawPicture('row', ROW, true)
    page = drawPicture('page', PAGE, false)
    leaveRow = flights.add(row)
    leavePage = flights.add(page)
    await Promise.resolve()
  })

  test('it flies from its row to the page, and is only seen once', async () => {
    await look('page')

    expect(flight).toMatchObject({ from: ROW, to: PAGE })
    expect([row.isHidden, page.isHidden]).toEqual([true, true])
  })

  test('the larger drawing flies, so it is sharp at both ends', async () => {
    await look('page')

    expect(flight).toMatchObject({ drawing: 'page', drawnSide: 100 })
  })

  test('it stands in its place once it has landed', async () => {
    await look('page')

    if (flight != null) {
      flights.land(flight)
    }

    expect(flight).toBeNull()
    expect([row.isHidden, page.isHidden]).toEqual([false, false])
  })

  test('somebody who turns back halfway sees it turn where it is', async () => {
    await look('page')

    if (flight != null) {
      flight.share.stopAnimation = function stopHalfway(tell) {
        tell?.(0.5)
      }
    }

    await look('row')

    expect(flight).toMatchObject({
      from: { left: 60, top: 200, width: 75, height: 75 },
      to: ROW,
    })
  })

  test('with less motion nothing flies', async () => {
    flights.setCanFly(false)
    await look('page')

    expect(flight).toBeNull()
    expect(page.isHidden).toBe(false)
  })

  test('nothing flies out from under another screen', async () => {
    await look('neither')
    await look('page')

    expect(flight).toBeNull()
  })

  test('it flies back from a page that is gone already', async () => {
    await look('page')

    if (flight != null) {
      flights.land(flight)
    }

    leavePage()
    await look('row')

    expect(flight).toMatchObject({ from: PAGE, to: ROW })
  })

  test('a row that scrolled out of sight gets no flight', async () => {
    leaveRow()
    row = drawPicture('row', { ...ROW, top: 1200 }, true)
    flights.add(row)
    await look('row')
    await look('page')

    expect(flight).toBeNull()
    expect(page.isHidden).toBe(false)
  })
})

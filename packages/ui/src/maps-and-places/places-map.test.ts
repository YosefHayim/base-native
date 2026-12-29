import { describe, expect, test } from 'vitest'

import { findLandSpans, isOnLand } from './land-spans'
import {
  dragCamera,
  findPoint,
  fitCamera,
  limitCamera,
  type MapCamera,
  measureWorld,
  mixCameras,
  NORTHERNMOST,
  projectPoint,
  type WorldPoint,
  zoomCamera,
} from './places-map-camera'
import {
  canGroupOpen,
  findPlacesInView,
  groupPlaces,
  type MapPlace,
  placeMarks,
  projectPlaces,
} from './places-map-groups'
import { listTiles } from './places-map-tiles'

const phone = { width: 390, height: 520 }
const tiles = {
  address: 'https://maps.example.com/{z}/{x}/{y}.png',
  credit: '© Example Maps',
}

const tokyoStation = { latitude: 35.6590699, longitude: 139.7006793 }
const greenwich = { latitude: 51.4779, longitude: -0.0015 }
const fiji = { latitude: -18.1416, longitude: 178.4419 }
const samoa = { latitude: -13.8333, longitude: -171.7667 }

function createPlace(
  id: string,
  { latitude, longitude }: Omit<MapPlace, 'id' | 'title'>,
): MapPlace {
  return { id, title: id, latitude, longitude }
}

// The same places every time, spread over the whole world.
function createPlaces(count: number): MapPlace[] {
  return Array.from({ length: count }, function createOne(_, number) {
    return createPlace(`place ${number}`, {
      latitude: ((number * 37) % 140) - 60 + (number % 7) / 10,
      longitude: ((number * 73) % 360) - 180 + (number % 11) / 10,
    })
  })
}

// Where a place is on the screen, from the middle of the map.
function readSpot(point: WorldPoint, camera: MapCamera) {
  const world = measureWorld(camera.zoom)

  return {
    right: (point.x - camera.x) * world,
    down: (point.y - camera.y) * world,
  }
}

describe('a place lands on its exact point', function describePlaces() {
  test('the picture with a place on it is the one that map services name', function findsKnownPictures() {
    const view = { ...projectPoint(tokyoStation), zoom: 18 }
    const [onlyTile] = listTiles(tiles, {
      camera: view,
      size: { width: 1, height: 1 },
    })

    expect(onlyTile?.address).toBe(
      'https://maps.example.com/18/232798/103246.png',
    )
  })

  test('0 degrees north and east is the middle of the world', function findsTheMiddle() {
    expect(projectPoint({ latitude: 0, longitude: 0 })).toEqual({
      x: 0.5,
      y: 0.5,
    })
  })

  test('from a place to the map and back is less than a millimeter off', function goesThereAndBack() {
    for (const place of [tokyoStation, greenwich, fiji, samoa]) {
      const point = findPoint(projectPoint(place))

      expect(point.latitude).toBeCloseTo(place.latitude, 8)
      expect(point.longitude).toBeCloseTo(place.longitude, 8)
    }
  })

  test('the poles are cut where the square of the world ends', function cutsThePoles() {
    const northPole = projectPoint({ latitude: 90, longitude: 0 })
    const southPole = projectPoint({ latitude: -90, longitude: 0 })

    expect(northPole.y).toBeCloseTo(0, 9)
    expect(southPole.y).toBeCloseTo(1, 9)
    expect(findPoint({ x: 0.5, y: 0 }).latitude).toBeCloseTo(NORTHERNMOST, 9)
  })
})

describe('moving the map', function describeMoving() {
  const start = { ...projectPoint(greenwich), zoom: 6 }
  const finger = { right: 120, down: -80 }

  test('what lies under the finger stays there while the map grows', function zoomsAroundTheFinger() {
    const world = measureWorld(start.zoom)
    const underFinger = {
      x: start.x + finger.right / world,
      y: start.y + finger.down / world,
    }

    const closer = zoomCamera(start, finger, 8.5)
    const halfway = mixCameras(start, closer, 0.5)

    for (const camera of [closer, halfway]) {
      const spot = readSpot(underFinger, camera)

      expect(spot.right).toBeCloseTo(finger.right, 4)
      expect(spot.down).toBeCloseTo(finger.down, 4)
    }
  })

  test('the map follows the finger point for point', function followsTheFinger() {
    const dragged = dragCamera(start, { right: 30, down: 12 })
    const spot = readSpot(start, dragged)

    expect(spot.right).toBeCloseTo(30, 6)
    expect(spot.down).toBeCloseTo(12, 6)
  })

  test('the map never shows anything above or below the world', function stopsAtThePoles() {
    const limits = { size: phone, largestZoom: 19 }
    const farNorth = limitCamera({ x: 0.5, y: -4, zoom: 3 }, limits)
    const topEdge = farNorth.y * measureWorld(3) - phone.height / 2

    expect(topEdge).toBeCloseTo(0, 6)
  })

  test('zooming out stops at the whole world, and all of it stays on the map', function stopsAtTheWorld() {
    const limits = { size: phone, largestZoom: 19 }
    const { y, zoom } = limitCamera({ x: 0.5, y: 0.9, zoom: -3 }, limits)
    const topEdge = phone.height / 2 - y * measureWorld(zoom)

    expect(measureWorld(zoom)).toBeCloseTo(phone.width, 6)
    expect(topEdge).toBeCloseTo(0, 6)
  })

  test('a phone shows places all over the world in its first view', function fitsTheWorld() {
    const projectedPlaces = projectPlaces(createPlaces(500))
    const camera = fitCamera(projectedPlaces, { size: phone, largestZoom: 14 })

    expect(findPlacesInView(projectedPlaces, camera, phone)).toHaveLength(500)
  })

  test('the first view has every place in it', function fitsAllPlaces() {
    const projectedPlaces = projectPlaces([
      createPlace('Tokyo', tokyoStation),
      createPlace('Greenwich', greenwich),
    ])
    const wide = { width: 900, height: 520 }
    const camera = fitCamera(projectedPlaces, { size: wide, largestZoom: 14 })

    expect(findPlacesInView(projectedPlaces, camera, wide)).toHaveLength(2)
  })
})

describe('the date line', function describeTheDateLine() {
  const islands = projectPlaces([
    createPlace('Fiji', fiji),
    createPlace('Samoa', samoa),
  ])

  test('two islands on both sides of it are shown close together', function fitsAcross() {
    const camera = fitCamera(islands, { size: phone, largestZoom: 14 })

    expect(camera.zoom).toBeGreaterThan(4)
    expect(findPlacesInView(islands, camera, phone)).toHaveLength(2)
  })

  test('places on both sides of it are neighbors, and share a pin', function groupsAcross() {
    const neighbors = projectPlaces([
      createPlace('west', { latitude: 0, longitude: 179.99 }),
      createPlace('east', { latitude: 0, longitude: -179.99 }),
    ])

    expect(groupPlaces(neighbors, 3)).toHaveLength(1)
  })

  test('the map goes on behind it, with the right pictures', function wrapsPictures() {
    const camera = { x: 1, y: 0.5, zoom: 3 }
    const shownTiles = listTiles(tiles, { camera, size: phone })
    const addresses = shownTiles.map(function readAddress({ address }) {
      return address
    })

    expect(addresses).toContain('https://maps.example.com/3/7/4.png')
    expect(addresses).toContain('https://maps.example.com/3/0/4.png')
    expect(new Set(addresses).size).toBe(addresses.length)
  })

  test('a pin behind it stands beside the pin before it', function placesPinsAcross() {
    const camera = { x: 0.999, y: projectPoint(fiji).y, zoom: 4 }
    const groups = groupPlaces(islands, 4)
    const marks = placeMarks(groups, { camera, size: phone, margin: 0 })
    const places = marks.map(function readLeft({ left }) {
      return left > 0 && left < phone.width
    })

    expect(places).toEqual([true, true])
  })
})

describe('pins that share a place', function describeGroups() {
  const places = createPlaces(500)
  const projectedPlaces = projectPlaces(places)

  test('every place is in exactly one group, from the world to a street', function losesNoPlace() {
    for (const zoom of [0, 1, 2.5, 4, 7, 12, 19]) {
      const groupedIds = groupPlaces(projectedPlaces, zoom)
        .flatMap(function listPlaces(group) {
          return group.places
        })
        .map(function readId(place) {
          return place.id
        })

      expect(groupedIds).toHaveLength(500)
      expect(new Set(groupedIds).size).toBe(500)
    }
  })

  test('two pins never stand so close that a finger meets both', function keepsPinsApart() {
    const groups = groupPlaces(projectedPlaces, 2)
    const camera = { x: 0.5, y: 0.5, zoom: 2 }

    for (const group of groups) {
      const spot = readSpot(group, camera)
      const others = groups.filter(function isOther(other) {
        return other != group
      })
      const distances = others.map(function measure(other) {
        const otherSpot = readSpot(other, camera)

        return Math.hypot(
          spot.right - otherSpot.right,
          spot.down - otherSpot.down,
        )
      })

      expect(Math.min(...distances)).toBeGreaterThanOrEqual(44)
    }
  })

  test('a group comes apart when the map gets closer', function comesApart() {
    const farGroups = groupPlaces(projectedPlaces, 1)
    const closeGroups = groupPlaces(projectedPlaces, 9)

    expect(farGroups.length).toBeLessThan(100)
    expect(closeGroups).toHaveLength(500)
  })

  test('places at one address stay together, so their list opens instead', function opensSameAddress() {
    const [group] = groupPlaces(
      projectPlaces([
        createPlace('dentist', greenwich),
        createPlace('bakery', greenwich),
      ]),
      19,
    )
    const [farGroup] = groupPlaces(projectedPlaces, 1)

    expect(group).toMatchObject({
      places: [{ id: 'dentist' }, { id: 'bakery' }],
    })
    expect(group && canGroupOpen(group, 19)).toBe(false)
    expect(farGroup && canGroupOpen(farGroup, 19)).toBe(true)
  })
})

describe('the ground of the map', function describeTheGround() {
  test('cities stand on land, and the oceans are free', function knowsLandAndSea() {
    const cities = [
      { latitude: 48.8566, longitude: 2.3522 },
      { latitude: -1.2921, longitude: 36.8219 },
      { latitude: -23.5505, longitude: -46.6333 },
      { latitude: 39.9042, longitude: 116.4074 },
      { latitude: 39.7392, longitude: -104.9903 },
    ]
    const seas = [
      { latitude: 30, longitude: -40 },
      { latitude: -20, longitude: 80 },
      { latitude: 0, longitude: -150 },
      // The Caspian Sea lies in the middle of the land.
      { latitude: 42, longitude: 51 },
    ]

    expect(cities.every(isOnLand)).toBe(true)
    expect(seas.some(isOnLand)).toBe(false)
  })

  test('land is about three tenths of the world', function measuresTheLand() {
    let land = 0
    let world = 0

    for (const step of Array(180).keys()) {
      const latitude = step - 89.5
      const share = Math.cos((latitude * Math.PI) / 180)

      for (const { west, east } of findLandSpans(latitude)) {
        land += ((east - west) / 360) * share
      }

      world += share
    }

    expect(land / world).toBeGreaterThan(0.27)
    expect(land / world).toBeLessThan(0.31)
  })
})

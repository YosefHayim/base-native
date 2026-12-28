import type { MapPoint, PickedAddress } from 'touchmade/location-picker'

import copy from '@/copy/location-picker.json'
import { waitLikeANetwork } from '@/docs/example-app'

// Points on the drawing, seen from its middle.
export interface TownSpot {
  x: number
  y: number
}

interface Street {
  at: number
  name: string
  main?: boolean
}

const TOWN_MIDDLE: MapPoint = { latitude: 38.69, longitude: -9.36 }
const DEGREES_PER_POINT_NORTH = 0.000_008_1
const DEGREES_PER_POINT_EAST = 0.000_010_4
const POINTS_PER_HOUSE = 9

export const TOWN_REACH = 600
export const TOWN_TURN = -9
export const RIVER_HALF_WIDTH = 34
export const PARK = { left: 226, right: 384, top: -294, bottom: -137 }

export const streetsDown: readonly Street[] = copy.streetsDown
export const streetsAcross: readonly Street[] = copy.streetsAcross

// In Rua dos Barcos, with the river and the park not far away.
export const START_POINT = readPoint({ x: 100, y: 34 })
export const MY_PLACE = readPoint({ x: 158, y: -168 })
export const SOUTH_OF_THE_RIVER = readPoint({ x: 120, y: 330 })

export function readPoint({ x, y }: TownSpot): MapPoint {
  return {
    latitude: TOWN_MIDDLE.latitude - y * DEGREES_PER_POINT_NORTH,
    longitude: TOWN_MIDDLE.longitude + x * DEGREES_PER_POINT_EAST,
  }
}

export function readSpot({ latitude, longitude }: MapPoint): TownSpot {
  return {
    x: (longitude - TOWN_MIDDLE.longitude) / DEGREES_PER_POINT_EAST,
    y: (TOWN_MIDDLE.latitude - latitude) / DEGREES_PER_POINT_NORTH,
  }
}

export function readRiverMiddle(x: number): number {
  return 215 + 32 * Math.sin(x / 170)
}

// The drawn town knows its streets, so every spot has a real address.
export async function findTownAddress(point: MapPoint): Promise<PickedAddress> {
  await waitLikeANetwork()

  const spot = turnBack(readSpot(point))
  const riverMiddle = readRiverMiddle(spot.x)

  if (Math.abs(spot.y - riverMiddle) < RIVER_HALF_WIDTH) {
    return { title: copy.river, problem: copy.inTheRiver }
  }

  if (isInPark(spot)) {
    return { title: copy.park, description: copy.cityNorth }
  }

  const title = nameHouse(spot)

  if (spot.y > riverMiddle) {
    return { title, description: copy.citySouth, problem: copy.tooFar }
  }

  return { title, description: copy.cityNorth }
}

export async function findMyPlaceInTown() {
  await waitLikeANetwork()

  return MY_PLACE
}

function isInPark({ x, y }: TownSpot): boolean {
  return x > PARK.left && x < PARK.right && y > PARK.top && y < PARK.bottom
}

function nameHouse({ x, y }: TownSpot): string {
  const streetDown = findNearestStreet(streetsDown, x)
  const streetAcross = findNearestStreet(streetsAcross, y)

  if (Math.abs(streetDown.at - x) < Math.abs(streetAcross.at - y)) {
    return `${streetDown.name} ${readHouseNumber(y)}`
  }

  return `${streetAcross.name} ${readHouseNumber(x)}`
}

function findNearestStreet(streets: readonly Street[], at: number): Street {
  let nearest: Street = { at: Number.POSITIVE_INFINITY, name: '' }

  for (const street of streets) {
    if (Math.abs(street.at - at) < Math.abs(nearest.at - at)) {
      nearest = street
    }
  }

  return nearest
}

function readHouseNumber(along: number): number {
  return Math.floor((along + TOWN_REACH) / POINTS_PER_HOUSE) + 1
}

// The streets are drawn a little turned, so a spot is turned back to find them.
function turnBack({ x, y }: TownSpot): TownSpot {
  const angle = (-TOWN_TURN * Math.PI) / 180

  return {
    x: x * Math.cos(angle) - y * Math.sin(angle),
    y: x * Math.sin(angle) + y * Math.cos(angle),
  }
}

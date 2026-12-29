import type { MapStop } from 'touchmade/map-stops'

import copy from '@/copy/map-stops.json'
import {
  measureStreetMeters,
  movePlace,
  type Place,
  readWalkedMinutes,
} from '@/place/geography'
import type { RememberedPlace } from '@/place/remembered-place'

export interface TownSpot {
  x: number
  y: number
}

export type TownSpots = Readonly<Record<string, TownSpot>>

export const METERS_PER_POINT = 4
export const START_ID = 'hotel'

// Somebody who shows their place stands on the crossing of the hotel.
const START_SPOT = { x: 148, y: 362 }

// Every town looks a little different, so every place gets one of these.
const NEIGHBORHOODS: readonly TownSpots[] = [
  {
    hotel: START_SPOT,
    bakery: { x: 88, y: 238 },
    museum: { x: 214, y: 118 },
    market: { x: 336, y: 180 },
    garden: { x: 272, y: 300 },
  },
  {
    hotel: START_SPOT,
    bakery: { x: 214, y: 300 },
    museum: { x: 88, y: 180 },
    market: { x: 272, y: 118 },
    garden: { x: 336, y: 180 },
  },
  {
    hotel: START_SPOT,
    bakery: { x: 88, y: 300 },
    museum: { x: 148, y: 118 },
    market: { x: 272, y: 180 },
    garden: { x: 336, y: 300 },
  },
]

export function pickNeighborhood({ latitude, longitude }: Place): TownSpots {
  const thousandths = Math.round((latitude + longitude) * 1000)
  const index = Math.abs(thousandths) % NEIGHBORHOODS.length

  return NEIGHBORHOODS[index] ?? {}
}

// The stops in the real world, with their distances from a real place.
export function createWalk(place: RememberedPlace) {
  const spots = pickNeighborhood(place)

  function readStopPlace({ id }: MapStop): Place {
    const spot = spots[id] ?? START_SPOT

    return movePlace(place, {
      east: (spot.x - START_SPOT.x) * METERS_PER_POINT,
      north: (START_SPOT.y - spot.y) * METERS_PER_POINT,
    })
  }

  function measureWay(from: MapStop, to: MapStop): number {
    return measureStreetMeters(readStopPlace(from), readStopPlace(to))
  }

  return {
    readMinutes(from: MapStop, to: MapStop): number {
      return readWalkedMinutes(measureWay(from, to))
    },

    measureMeters(stops: readonly MapStop[]): number {
      let meters = 0

      for (const [index, stop] of stops.entries()) {
        const previousStop = stops[index - 1]

        if (previousStop != null) {
          meters += measureWay(previousStop, stop)
        }
      }

      return meters
    },
  }
}

export function startFromYou(stops: readonly MapStop[]): MapStop[] {
  return stops.map(function nameStart(stop) {
    if (stop.id == START_ID) {
      return { ...stop, label: copy.youAreHere }
    }

    return stop
  })
}

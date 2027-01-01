import type { MapPlace, MapTiles } from 'touchmade/places-map'

import copy from '@/copy/places-map.json'

// Stands in for a map service, so the website never calls one. Every picture
// shows its own number.
const TILE_START =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">' +
  '<path fill="#e6ebe4" d="M0 0h256v256H0z"/>' +
  '<path fill="none" stroke="#fff" stroke-width="14" d="M0 74h256M92 0v256M92 168h164"/>' +
  '<path fill="#c9dcc4" d="M116 192h116v44H116z"/>' +
  '<text x="24" y="42" font-family="sans-serif" font-size="17" fill="#5c6b58">'
const TILE_END = '</text></svg>'

export const exampleTiles: MapTiles = {
  address: `data:image/svg+xml,${encodeURIComponent(TILE_START)}{z}/{x}/{y}${encodeURIComponent(TILE_END)}`,
  credit: copy.credit,
  creditHref: '/components/places-map',
}

// No picture comes back, as on a phone in a tunnel.
export const lostTiles: MapTiles = {
  address: 'data:image/png;base64,{z}{x}{y}',
  credit: copy.credit,
}

const PORTO = { latitude: 41.1406, longitude: -8.6131 }

// Three doors at one address, and a neighbor down the street.
export const housePlaces: MapPlace[] = [
  ...copy.house.map(function placeInHouse(door) {
    return { ...door, ...PORTO }
  }),
  { ...copy.houseNeighbor, latitude: 41.1392, longitude: -8.6209 },
]

const TOWNS = copy.lighthouses.length

// Around the lighthouses, and the same ones every time.
export function createManyPlaces(count: number): MapPlace[] {
  return Array.from({ length: count }, function createPlace(_, number) {
    const town = copy.lighthouses[number % TOWNS]
    const turn = number * 2.4
    const reach = Math.sqrt(number / count) * 14

    return {
      id: `many ${number}`,
      title: `${copy.manyPlace} ${number + 1}`,
      latitude: (town?.latitude ?? 0) + Math.sin(turn) * reach,
      longitude: (town?.longitude ?? 0) + Math.cos(turn) * reach,
    }
  })
}

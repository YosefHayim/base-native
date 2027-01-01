import type { LocationPickerMap, MapPoint } from 'touchmade/location-picker'

import copy from '@/copy/location-picker.json'
import { movePlace, readMetersAway, writePlace } from '@/place/geography'
import type { RememberedPlace } from '@/place/remembered-place'

import { findTownAddress, MY_PLACE } from './location-picker-streets'
import { TownMap } from './location-picker-town'

// The drawn town, moved so that somebody stands on one of its streets. Every
// point the picker tells is a real one.
export function createTownAroundYou(place: RememberedPlace) {
  function findInTown(point: MapPoint): MapPoint {
    return movePlace(MY_PLACE, readMetersAway(place, point))
  }

  function findInWorld(townPoint: MapPoint): MapPoint {
    return movePlace(place, readMetersAway(MY_PLACE, townPoint))
  }

  return {
    async findAddress(point: MapPoint) {
      const townPoint = findInTown(point)
      const address = await findTownAddress(townPoint)

      return {
        ...address,
        description: `${copy.inventedStreet} ${writePlace(point)}`,
      }
    },

    renderMap({ point, onMoveStart, onMoveEnd }: LocationPickerMap) {
      function tellRealPoint(townPoint: MapPoint) {
        onMoveEnd(findInWorld(townPoint))
      }

      return (
        <TownMap
          myPlace={place}
          onMoveEnd={tellRealPoint}
          onMoveStart={onMoveStart}
          point={findInTown(point)}
        />
      )
    },
  }
}

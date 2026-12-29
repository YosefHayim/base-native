import { StyleSheet } from 'react-native'
import { PlacesMap } from 'touchmade/places-map'

import copy from '@/copy/places-map.json'
import { exampleApp } from '@/docs/example-app'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import {
  createManyPlaces,
  exampleTiles,
  housePlaces,
  lostTiles,
} from '@/pages/places-map-examples'

const manyPlaces = createManyPlaces(500)
const PORTO_VIEW = { latitude: 41.1399, longitude: -8.617, zoom: 14 }
const EUROPE_VIEW = { latitude: 48, longitude: 4, zoom: 3.4 }

export async function findLisbon() {
  await exampleApp.saysYes()

  return { latitude: 38.72, longitude: -9.14 }
}

export async function refuseLocation() {
  await exampleApp.saysYes()

  return null
}

export function PlacesMapPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.togetherNote} title={copy.togetherTitle}>
        <SampleCase api={copy.manyApi} name={copy.manyName} span="full">
          <PlacesMap places={manyPlaces} style={looks.tallMap} />
        </SampleCase>

        <SampleCase
          api={copy.sameAddressApi}
          name={copy.sameAddressName}
          span="half"
        >
          <PlacesMap places={housePlaces} style={looks.map} />
        </SampleCase>

        <SampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <PlacesMap
            defaultValue="farol"
            defaultView={EUROPE_VIEW}
            places={copy.lighthouses}
            style={looks.map}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.groundNote} title={copy.groundTitle}>
        <SampleCase api={copy.tilesApi} name={copy.tilesName} span="half">
          <PlacesMap
            defaultView={PORTO_VIEW}
            places={housePlaces}
            style={looks.map}
            tiles={exampleTiles}
          />
        </SampleCase>

        <SampleCase line={copy.offlineLine} name={copy.offlineName} span="half">
          <PlacesMap
            defaultView={EUROPE_VIEW}
            places={copy.lighthouses}
            style={looks.map}
            tiles={lostTiles}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.myPlaceNote} title={copy.myPlaceTitle}>
        <SampleCase api={copy.foundApi} name={copy.foundName} span="half">
          <PlacesMap
            onFindMyPlace={findLisbon}
            places={copy.lighthouses}
            style={looks.map}
          />
        </SampleCase>

        <SampleCase api={copy.refusedApi} name={copy.refusedName} span="half">
          <PlacesMap
            onFindMyPlace={refuseLocation}
            places={[]}
            style={looks.map}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  map: {
    height: 380,
  },
  tallMap: {
    height: 460,
  },
})

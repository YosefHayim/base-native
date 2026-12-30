import { StyleSheet } from 'react-native'
import { PlacesMap } from 'touchmade/places-map'

import copy from '@/copy/places-map.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { exampleApp } from '@/docs/example-apps/example-app'
import {
  createManyPlaces,
  exampleTiles,
  housePlaces,
  lostTiles,
} from '@/examples/maps-and-places/places-map-example-data'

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

export function PlacesMapExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.togetherNote} title={copy.togetherTitle}>
        <ExampleCase api={copy.manyApi} name={copy.manyName} span="full">
          <PlacesMap places={manyPlaces} style={styles.tallMap} />
        </ExampleCase>

        <ExampleCase
          api={copy.sameAddressApi}
          name={copy.sameAddressName}
          span="half"
        >
          <PlacesMap places={housePlaces} style={styles.map} />
        </ExampleCase>

        <ExampleCase api={copy.oneApi} name={copy.oneName} span="half">
          <PlacesMap
            defaultValue="farol"
            defaultView={EUROPE_VIEW}
            places={copy.lighthouses}
            style={styles.map}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.groundNote} title={copy.groundTitle}>
        <ExampleCase api={copy.tilesApi} name={copy.tilesName} span="half">
          <PlacesMap
            defaultView={PORTO_VIEW}
            places={housePlaces}
            style={styles.map}
            tiles={exampleTiles}
          />
        </ExampleCase>

        <ExampleCase
          line={copy.offlineLine}
          name={copy.offlineName}
          span="half"
        >
          <PlacesMap
            defaultView={EUROPE_VIEW}
            places={copy.lighthouses}
            style={styles.map}
            tiles={lostTiles}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.myPlaceNote} title={copy.myPlaceTitle}>
        <ExampleCase api={copy.foundApi} name={copy.foundName} span="half">
          <PlacesMap
            onFindMyPlace={findLisbon}
            places={copy.lighthouses}
            style={styles.map}
          />
        </ExampleCase>

        <ExampleCase api={copy.refusedApi} name={copy.refusedName} span="half">
          <PlacesMap
            onFindMyPlace={refuseLocation}
            places={[]}
            style={styles.map}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  map: {
    height: 380,
  },
  tallMap: {
    height: 460,
  },
})

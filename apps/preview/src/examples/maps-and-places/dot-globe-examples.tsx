import { StyleSheet } from 'react-native'
import { DotGlobe } from 'touchmade/dot-globe'

import copy from '@/copy/dot-globe.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const PACIFIC = { latitude: 30, longitude: -150 }

export function DotGlobeExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.placesNote} title={copy.placesTitle}>
        <ExampleCase api={copy.journeyApi} name={copy.journeyName} span="half">
          <DotGlobe
            arcs={copy.journey}
            defaultCenter={PACIFIC}
            places={copy.cities}
            style={styles.globe}
            turnsAlone={false}
          />
        </ExampleCase>

        <ExampleCase api={copy.chosenApi} name={copy.chosenName} span="half">
          <DotGlobe
            defaultValue="mumbai"
            places={copy.cities}
            style={styles.globe}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stillNote} title={copy.stillTitle}>
        <ExampleCase
          api={copy.customersApi}
          name={copy.customersName}
          span="half"
        >
          <DotGlobe places={copy.cities} style={styles.globe} />
        </ExampleCase>

        <ExampleCase api={copy.stillApi} name={copy.stillName} span="half">
          <DotGlobe
            arcs={copy.parcels}
            places={copy.cities}
            style={styles.globe}
            turnsAlone={false}
          />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <DotGlobe places={[]} style={styles.globe} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  globe: {
    height: 400,
  },
})

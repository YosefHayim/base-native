import { StyleSheet } from 'react-native'
import { DotGlobe } from 'touchmade/dot-globe'

import copy from '@/copy/dot-globe.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const PACIFIC = { latitude: 30, longitude: -150 }

export function DotGlobePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.placesNote} title={copy.placesTitle}>
        <SampleCase api={copy.journeyApi} name={copy.journeyName} span="half">
          <DotGlobe
            arcs={copy.journey}
            defaultCenter={PACIFIC}
            places={copy.cities}
            style={looks.globe}
            turnsAlone={false}
          />
        </SampleCase>

        <SampleCase api={copy.chosenApi} name={copy.chosenName} span="half">
          <DotGlobe
            defaultValue="mumbai"
            places={copy.cities}
            style={looks.globe}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stillNote} title={copy.stillTitle}>
        <SampleCase
          api={copy.customersApi}
          name={copy.customersName}
          span="half"
        >
          <DotGlobe places={copy.cities} style={looks.globe} />
        </SampleCase>

        <SampleCase api={copy.stillApi} name={copy.stillName} span="half">
          <DotGlobe
            arcs={copy.parcels}
            places={copy.cities}
            style={looks.globe}
            turnsAlone={false}
          />
        </SampleCase>

        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <DotGlobe places={[]} style={looks.globe} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  globe: {
    height: 400,
  },
})

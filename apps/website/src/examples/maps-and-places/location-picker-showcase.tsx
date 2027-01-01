import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  LocationPicker,
  type MapPoint,
  type PickedLocation,
} from 'touchmade/location-picker'
import { Text } from 'touchmade/text'

import copy from '@/copy/location-picker.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import { createTownAroundYou } from '@/examples/maps-and-places/location-picker-around-you'
import {
  findTownAddress,
  START_POINT,
} from '@/examples/maps-and-places/location-picker-streets'
import { renderTown } from '@/examples/maps-and-places/location-picker-town'
import { myPlace, useMyPlace } from '@/place/my-place'
import type { RememberedPlace } from '@/place/remembered-place'
import { UseMyLocation } from '@/place/use-my-location'

const labels = { confirm: copy.showcaseConfirm }

export function LocationPickerShowcase() {
  const { place } = useMyPlace()
  const [chosen, setChosen] = useState<PickedLocation | null>(null)

  function changeAgain() {
    setChosen(null)
  }

  if (chosen != null) {
    return (
      <ShowcaseSheet view="chosen">
        <View style={styles.words}>
          <Text style={styles.line}>{copy.showcaseDone}</Text>
          <ShowcaseTitle>{chosen.address?.title}</ShowcaseTitle>
          <Text style={styles.line}>{chosen.address?.description}</Text>
        </View>
        <Button
          entrance="none"
          label={copy.showcaseChange}
          onPress={changeAgain}
          variant="outline"
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet view="map">
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <UseMyLocation reason={copy.placeReason} />

      <PickerInTown
        // Another town starts from its own place again.
        key={place?.savedAt}
        place={place}
        onConfirm={setChosen}
      />
    </ShowcaseSheet>
  )
}

interface PickerInTownProps {
  place: RememberedPlace | null
  onConfirm: (location: PickedLocation) => void
}

function PickerInTown({ place, onConfirm }: PickerInTownProps) {
  const [town] = useState(function openTown() {
    if (place == null) {
      return {
        findAddress: findTownAddress,
        renderMap: renderTown,
        start: START_POINT,
      }
    }

    return { ...createTownAroundYou(place), start: place }
  })
  const [point, setPoint] = useState<MapPoint>(town.start)

  // The first press asks the browser. After a yes it only goes back there.
  async function findMyPlace() {
    return place ?? myPlace.ask()
  }

  return (
    <LocationPicker
      entrance="none"
      words={labels}
      onConfirm={onConfirm}
      onFindAddress={town.findAddress}
      onFindMyPlace={findMyPlace}
      onValueChange={setPoint}
      style={styles.picker}
      value={point}
    >
      {town.renderMap}
    </LocationPicker>
  )
}

const styles = StyleSheet.create({
  words: {
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  // The map goes to the edge of the sheet, as it does on a phone.
  picker: {
    width: 'auto',
    height: 520,
    marginHorizontal: -14,
    marginBottom: -14,
  },
})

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
import { ShowcaseSheet } from '@/docs/showcase-sheet'
import { createTownAroundYou } from '@/pages/location-picker-around-you'
import { findTownAddress, START_POINT } from '@/pages/location-picker-streets'
import { renderTown } from '@/pages/location-picker-town'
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
        <View style={looks.words}>
          <Text style={looks.line}>{copy.showcaseDone}</Text>
          <Text style={looks.title}>{chosen.address?.title}</Text>
          <Text style={looks.line}>{chosen.address?.description}</Text>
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
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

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
      labels={labels}
      onConfirm={onConfirm}
      onFindAddress={town.findAddress}
      onFindMyPlace={findMyPlace}
      onValueChange={setPoint}
      style={looks.picker}
      value={point}
    >
      {town.renderMap}
    </LocationPicker>
  )
}

const looks = StyleSheet.create({
  words: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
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

import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { LocationPicker, type PickedLocation } from 'touchmade/location-picker'

import copy from '@/copy/location-picker.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'
import {
  findMyPlaceInTown,
  findTownAddress,
  START_POINT,
} from '@/pages/location-picker-streets'
import { renderTown } from '@/pages/location-picker-town'

const labels = { confirm: copy.showcaseConfirm }

export function LocationPickerShowcase() {
  const [point, setPoint] = useState(START_POINT)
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

      <LocationPicker
        entrance="none"
        labels={labels}
        onConfirm={setChosen}
        onFindAddress={findTownAddress}
        onFindMyPlace={findMyPlaceInTown}
        onValueChange={setPoint}
        style={looks.picker}
        value={point}
      >
        {renderTown}
      </LocationPicker>
    </ShowcaseSheet>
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

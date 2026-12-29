import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { type MapPlace, PlacesMap } from 'touchmade/places-map'
import { Text } from 'touchmade/text'

import copy from '@/copy/places-map.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const EUROPE = { latitude: 53, longitude: 2, zoom: 2.9 }

export function PlacesMapShowcase() {
  const [askedPlace, setAskedPlace] = useState<MapPlace | null>(null)

  function showQuestion(place: MapPlace) {
    function handleAsk() {
      setAskedPlace(place)
    }

    return (
      <Button entrance="none" label={copy.showcaseBook} onPress={handleAsk} />
    )
  }

  function handleBack() {
    setAskedPlace(null)
  }

  if (askedPlace != null) {
    return (
      <ShowcaseSheet view="asked">
        <View style={looks.words}>
          <Text style={looks.title}>{askedPlace.title}</Text>
          <Text style={looks.line}>{copy.showcaseAsked}</Text>
        </View>
        <Button
          entrance="none"
          label={copy.showcaseBack}
          onPress={handleBack}
          variant="outline"
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet view="map">
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <PlacesMap
        defaultView={EUROPE}
        entrance="none"
        places={copy.lighthouses}
        renderPlace={showQuestion}
        style={looks.map}
      />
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
  map: {
    width: 'auto',
    height: 500,
    marginHorizontal: -14,
    marginBottom: -14,
  },
})

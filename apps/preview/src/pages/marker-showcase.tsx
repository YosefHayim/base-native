import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Dot } from 'touchmade/dot'
import { Marker, MarkerContent, MarkerIcon } from 'touchmade/marker'

import copy from '@/copy/marker.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

function showStep(step: string) {
  return (
    <Marker key={step} entrance="none">
      <MarkerIcon>
        <Dot entrance="none" size="sm" />
      </MarkerIcon>
      <MarkerContent>{step}</MarkerContent>
    </Marker>
  )
}

export function MarkerShowcase() {
  const [showsEarlier, setShowsEarlier] = useState(false)

  function toggleEarlier() {
    setShowsEarlier(showsEarlier == false)
  }

  return (
    <ShowcaseSheet>
      <Marker entrance="none" variant="border">
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
      </Marker>

      {showsEarlier && (
        <>
          <Marker entrance="none" variant="separator">
            {copy.showcaseEarlierDay}
          </Marker>
          {copy.showcaseEarlierSteps.map(showStep)}
        </>
      )}

      <Marker entrance="none" variant="separator">
        {copy.showcaseLatestDay}
      </Marker>
      {copy.showcaseLatestSteps.map(showStep)}

      <Button
        entrance="none"
        label={pickToggleLabel(showsEarlier)}
        onPress={toggleEarlier}
        size="sm"
        variant="outline"
      />
    </ShowcaseSheet>
  )
}

function pickToggleLabel(showsEarlier: boolean) {
  if (showsEarlier) {
    return copy.showcaseHide
  }

  return copy.showcaseShow
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
})

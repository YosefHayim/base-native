import { Button } from 'base-native/button'
import { Dot } from 'base-native/dot'
import { Marker, MarkerContent, MarkerIcon } from 'base-native/marker'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/marker.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

function showStep(step: string) {
  return (
    <Marker key={step} entrance="none">
      <MarkerIcon>
        <Dot entrance="none" size="s" />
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
        size="small"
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
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
})

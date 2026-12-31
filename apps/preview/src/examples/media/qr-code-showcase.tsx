import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { QrCode } from 'touchmade/qr-code'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/qr-code.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function QrCodeShowcase() {
  const [chosenPlace, setChosenPlace] = useState('Dining room')

  const network = copy.showcaseNetworks.find(function isChosen(candidate) {
    return candidate.place == chosenPlace
  })

  // Pressing the chosen place again leaves it chosen.
  function handlePlaceChange(nextPlace: string) {
    if (nextPlace != '') {
      setChosenPlace(nextPlace)
    }
  }

  if (network == null) {
    return null
  }

  const joinText = `WIFI:T:WPA;S:${network.networkName};P:${network.password};;`

  return (
    <ShowcaseSheet>
      <ToggleGroup
        entrance="none"
        label={copy.showcaseGroupLabel}
        onValueChange={handlePlaceChange}
        spacing={8}
        style={styles.choices}
        type="single"
        value={chosenPlace}
      >
        {copy.showcaseNetworks.map(function showPlace({ place }) {
          return (
            <ToggleGroupItem key={place} value={place}>
              {place}
            </ToggleGroupItem>
          )
        })}
      </ToggleGroup>

      <View style={styles.code}>
        <QrCode entrance="none" size="xl" text={joinText} />
      </View>

      <View style={styles.words}>
        <CrossFade name={network.networkName}>
          <Text style={styles.label}>{network.networkName}</Text>
        </CrossFade>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  choices: {
    alignSelf: 'center',
  },
  code: {
    alignItems: 'center',
  },
  words: {
    gap: 2,
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    textAlign: 'center',
  },
})

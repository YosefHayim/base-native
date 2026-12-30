import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { QrCode } from 'touchmade/qr-code'

import copy from '@/copy/qr-code.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface Network {
  place: string
  networkName: string
  password: string
}

export function QrCodeShowcase() {
  const [chosenPlace, setChosenPlace] = useState('Dining room')

  const network = copy.showcaseNetworks.find(function isChosen(candidate) {
    return candidate.place == chosenPlace
  })

  function showPlace(candidate: Network) {
    return (
      <Button
        key={candidate.place}
        entrance="none"
        label={candidate.place}
        onPress={function choosePlace() {
          setChosenPlace(candidate.place)
        }}
        size="sm"
        variant={pickChoiceVariant(candidate.place == chosenPlace)}
      />
    )
  }

  if (network == null) {
    return null
  }

  const joinText = `WIFI:T:WPA;S:${network.networkName};P:${network.password};;`

  return (
    <ShowcaseSheet>
      <View style={styles.choices}>{copy.showcaseNetworks.map(showPlace)}</View>

      <View style={styles.code}>
        <QrCode entrance="none" size="xl" text={joinText} />
      </View>

      <View style={styles.words}>
        <Text style={styles.label}>{network.networkName}</Text>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>
    </ShowcaseSheet>
  )
}

function pickChoiceVariant(isChosen: boolean) {
  if (isChosen) {
    return 'secondary'
  }

  return 'ghost'
}

const styles = StyleSheet.create({
  choices: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  code: {
    alignItems: 'center',
  },
  words: {
    alignItems: 'center',
    gap: 2,
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})

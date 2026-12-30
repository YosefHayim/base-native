import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { ChipGroup } from 'touchmade/chip-group'
import { design } from 'touchmade/design'

import copy from '@/copy/chip-group.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { countPlaces, needChips } from './chip-group-chips'

export function ChipGroupShowcase() {
  const [openTime, setOpenTime] = useState('any')
  const [needs, setNeeds] = useState(['wifi'])
  const placeCount = countPlaces({ openTime, needs })

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <ChipGroup
        chips={copy.openTimes}
        entrance="none"
        label={copy.openLabel}
        layout="scroll"
        type="single"
        value={openTime}
        onValueChange={setOpenTime}
      />

      <ChipGroup
        chips={needChips}
        entrance="none"
        label={copy.needsLabel}
        type="multiple"
        value={needs}
        visibleCount={4}
        onValueChange={setNeeds}
      />

      <Button
        disabled={placeCount == 0}
        entrance="none"
        label={writePlaces(placeCount)}
        size="lg"
        onPress={stayHere}
      />
    </ShowcaseSheet>
  )
}

function stayHere() {}

function writePlaces(placeCount: number): string {
  if (placeCount == 0) {
    return copy.showNone
  }

  if (placeCount == 1) {
    return copy.showOne
  }

  return copy.showMany.replace('{count}', String(placeCount))
}

const styles = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})

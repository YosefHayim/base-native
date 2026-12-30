import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { type Hemisphere, MoonDial } from 'touchmade/moon-dial'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/moon-dial.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const words = copy.showcase
const FIRST_NIGHT = new Date(2026, 7, 20, 21)

export function MoonDialShowcase() {
  const [night, setNight] = useState(FIRST_NIGHT)
  const [hemisphere, setHemisphere] = useState<Hemisphere>('north')

  // Pressing the chosen half again leaves it chosen.
  function chooseHemisphere(choice: string) {
    if (choice == 'north' || choice == 'south') {
      setHemisphere(choice)
    }
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{words.title}</Text>
        <Text style={styles.line}>{words.line}</Text>
      </View>

      <MoonDial
        hemisphere={hemisphere}
        onValueChange={setNight}
        value={night}
      />

      <View style={styles.earth}>
        <Text style={styles.line}>{words.earth}</Text>
        <ToggleGroup
          entrance="none"
          label={words.earth}
          onValueChange={chooseHemisphere}
          type="single"
          value={hemisphere}
          variant="outline"
        >
          <ToggleGroupItem value="north">{words.north}</ToggleGroupItem>
          <ToggleGroupItem value="south">{words.south}</ToggleGroupItem>
        </ToggleGroup>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  earth: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
})

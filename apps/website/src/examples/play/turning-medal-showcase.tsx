import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { TurningMedal } from 'touchmade/turning-medal'

import copy from '@/copy/turning-medal.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function TurningMedalShowcase() {
  return (
    <ShowcaseSheet>
      <TurningMedal
        date={copy.showcase.date}
        icon="flag"
        label={copy.showcase.heading}
        metal={copy.gold}
        record={copy.showcase.record}
        size={200}
      />

      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcase.heading}</Text>
        <Text style={styles.line}>{copy.showcase.line}</Text>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  words: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
})

import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { DotGlobe } from 'touchmade/dot-globe'
import { Text } from 'touchmade/text'

import copy from '@/copy/dot-globe.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

export function DotGlobeShowcase() {
  return (
    <ShowcaseSheet view="globe">
      <View style={styles.words}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <DotGlobe
        arcs={copy.parcels}
        entrance="none"
        places={copy.cities}
        style={styles.globe}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  words: {
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  // The globe is as wide as the sheet.
  globe: {
    width: 'auto',
    height: 500,
    marginHorizontal: -14,
    marginBottom: -14,
  },
})

import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { DotGlobe } from 'touchmade/dot-globe'
import { Text } from 'touchmade/text'

import copy from '@/copy/dot-globe.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function DotGlobeShowcase() {
  return (
    <ShowcaseSheet view="globe">
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <DotGlobe
        arcs={copy.parcels}
        entrance="none"
        places={copy.cities}
        style={looks.globe}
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
  // The globe is as wide as the sheet.
  globe: {
    width: 'auto',
    height: 500,
    marginHorizontal: -14,
    marginBottom: -14,
  },
})

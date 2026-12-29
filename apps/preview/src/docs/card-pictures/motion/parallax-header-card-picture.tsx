import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ParallaxHeader } from 'touchmade/parallax-header'

import copy from '@/copy/parallax-header.json'
import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

export function ParallaxHeaderCardPicture() {
  return (
    <View style={looks.screen}>
      <ParallaxHeader
        description={copy.sampleLine}
        height={136}
        picture={<MadeiraPicture place="peaks" />}
        title={copy.sampleTitle}
      >
        <Text style={looks.words}>{copy.sampleWords}</Text>
      </ParallaxHeader>
    </View>
  )
}

const looks = StyleSheet.create({
  screen: {
    width: 200,
    height: 190,
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 16,
    borderCurve: 'continuous',
  },
  words: {
    padding: 14,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})

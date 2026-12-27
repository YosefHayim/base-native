import { design } from 'base-native/design'
import { ParallaxHeader } from 'base-native/parallax-header'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/parallax-header.json'
import { MadeiraPicture } from '@/pages/expanding-card-pictures'

export function ParallaxHeaderSample() {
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

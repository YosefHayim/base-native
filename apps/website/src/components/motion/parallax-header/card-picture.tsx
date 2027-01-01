import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ParallaxHeader } from 'touchmade/parallax-header'
import { MadeiraPicture } from '@/components/overlays/expanding-card/pictures'
import copy from './words.json'

export function ParallaxHeaderCardPicture() {
  return (
    <View style={styles.screen}>
      <ParallaxHeader
        description={copy.sampleLine}
        height={136}
        picture={<MadeiraPicture place="peaks" />}
        title={copy.sampleTitle}
      >
        <Text style={styles.words}>{copy.sampleWords}</Text>
      </ParallaxHeader>
    </View>
  )
}

const styles = StyleSheet.create({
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

import { StyleSheet, Text } from 'react-native'
import { AspectRatio } from 'touchmade/aspect-ratio'
import { design } from 'touchmade/design'

export function AspectRatioCardPicture() {
  return (
    <AspectRatio entrance="none" ratio={wideFrameRatio} style={styles.frame}>
      <Text style={styles.words}>16:9</Text>
    </AspectRatio>
  )
}

const wideFrameRatio = 16 / 9
const aspectFrameWidth = 220

const styles = StyleSheet.create({
  frame: {
    width: aspectFrameWidth,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: design.secondary,
    borderRadius: design.radiusMedium,
  },
  words: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '500',
  },
})

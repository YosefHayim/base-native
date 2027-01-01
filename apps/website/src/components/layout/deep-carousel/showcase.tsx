import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DeepCarousel } from 'touchmade/deep-carousel'
import { design } from 'touchmade/design'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { drawRooms } from './rooms'
import copy from './words.json'

export function DeepCarouselShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.line}>{copy.showcaseLine}</Text>
      </View>

      <DeepCarousel
        cardHeight={280}
        defaultValue={1}
        entrance="none"
        label={copy.showcaseLabel}
      >
        {drawRooms()}
      </DeepCarousel>

      <Button
        entrance="none"
        label={copy.showcaseButton}
        size="lg"
        onPress={stayHere}
      />
    </ShowcaseSheet>
  )
}

function stayHere() {}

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

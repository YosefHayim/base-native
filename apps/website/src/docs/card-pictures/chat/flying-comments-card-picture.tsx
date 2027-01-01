import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/flying-comments.json'
import { Sunset } from '@/examples/chat/flying-comments-sunset'

const places = [
  { top: 14, start: 18 },
  { top: 50, start: 84 },
  { top: 86, start: 34 },
]

// The comments on their way, standing still.
export function FlyingCommentsCardPicture() {
  return (
    <View style={styles.picture}>
      <Sunset height={150} />

      {places.map(function drawComment(place, commentNumber) {
        const text = copy.comments[commentNumber]?.text

        return (
          <Text key={text} style={[styles.comment, place]}>
            {text}
          </Text>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  picture: {
    width: 230,
    overflow: 'hidden',
    borderRadius: 14,
  },
  comment: {
    position: 'absolute',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 13,
    backgroundColor: design.background,
    color: design.foreground,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
})

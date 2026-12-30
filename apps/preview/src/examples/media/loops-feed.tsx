import { StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { design } from 'touchmade/design'

import copy from '@/copy/waiting-shutter.json'

// A made-up feed of short videos, for behind the waiting shutter.
export function LoopsFeed() {
  return (
    <View style={styles.feed}>
      {copy.showcase.posts.map(function showPost({ id, title, views }, place) {
        return (
          <View
            key={id}
            style={[styles.post, { backgroundColor: POST_COLORS[place] }]}
          >
            <Svg height={16} viewBox="0 0 13 16" width={13}>
              <Path d="M0 0l13 8-13 8z" fill={design.viewerInk} />
            </Svg>
            <View>
              <Text numberOfLines={2} style={styles.title}>
                {title}
              </Text>
              <Text style={styles.views}>{views}</Text>
            </View>
          </View>
        )
      })}
    </View>
  )
}

const POST_COLORS = ['#b4532a', '#2f6f73', '#5b4b8a', '#8a2f4f']

const styles = StyleSheet.create({
  feed: {
    flexGrow: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 4,
    backgroundColor: design.card,
  },
  post: {
    width: '50%',
    minHeight: 160,
    flexGrow: 1,
    justifyContent: 'space-between',
    padding: 12,
    borderWidth: 3,
    borderColor: design.card,
    borderRadius: 14,
  },
  title: {
    color: design.viewerInk,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
  views: {
    marginTop: 2,
    color: design.viewerInk,
    fontSize: 12,
    lineHeight: 16,
  },
})

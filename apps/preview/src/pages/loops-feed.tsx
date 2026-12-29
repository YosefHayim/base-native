import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/waiting-shutter.json'

// A made-up feed of short videos, for behind the waiting shutter.
export function LoopsFeed() {
  return (
    <View style={looks.feed}>
      {copy.showcase.posts.map(function showPost({ id, title, views }, place) {
        return (
          <View
            key={id}
            style={[looks.post, { backgroundColor: POST_COLORS[place] }]}
          >
            <View style={looks.play} />
            <View>
              <Text numberOfLines={2} style={looks.title}>
                {title}
              </Text>
              <Text style={looks.views}>{views}</Text>
            </View>
          </View>
        )
      })}
    </View>
  )
}

const POST_COLORS = ['#b4532a', '#2f6f73', '#5b4b8a', '#8a2f4f']

const looks = StyleSheet.create({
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
  play: {
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderLeftWidth: 13,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: design.viewerInk,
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

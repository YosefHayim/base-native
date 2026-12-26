import { ShowMore } from 'base-native/show-more'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/show-more.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface Review {
  guest: string
  stay: string
  words: string
}

export function ShowMoreShowcase() {
  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseRating}</Text>
      </View>

      {copy.showcaseReviews.map(showReview)}
    </ShowcaseSheet>
  )
}

function showReview(review: Review) {
  return (
    <View key={review.guest} style={looks.review}>
      <View style={looks.heading}>
        <Text style={looks.guest}>{review.guest}</Text>
        <Text style={looks.line}>{review.stay}</Text>
      </View>

      <ShowMore entrance="none" lines={4}>
        {review.words}
      </ShowMore>
    </View>
  )
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  review: {
    gap: 10,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  guest: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
})

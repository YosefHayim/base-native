import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ShowMore } from 'touchmade/show-more'

import copy from '@/copy/show-more.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

interface Review {
  guest: string
  stay: string
  words: string
}

export function ShowMoreShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>{copy.showcaseRating}</Text>
      </View>

      {copy.showcaseReviews.map(showReview)}
    </ShowcaseSheet>
  )
}

function showReview(review: Review) {
  return (
    <View key={review.guest} style={styles.review}>
      <View style={styles.heading}>
        <Text style={styles.guest}>{review.guest}</Text>
        <Text style={styles.line}>{review.stay}</Text>
      </View>

      <ShowMore entrance="none" lines={4}>
        {review.words}
      </ShowMore>
    </View>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  review: {
    gap: 10,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  guest: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})

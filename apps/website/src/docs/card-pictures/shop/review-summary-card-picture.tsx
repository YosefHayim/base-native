import { StyleSheet } from 'react-native'
import { ReviewSummary } from 'touchmade/review-summary'

import copy from '@/copy/review-summary.json'

export function ReviewSummaryCardPicture() {
  return (
    <ReviewSummary
      counts={copy.counts}
      entrance="none"
      locale={copy.locale}
      style={styles.summary}
    />
  )
}

const styles = StyleSheet.create({
  summary: {
    width: 232,
    alignSelf: 'center',
  },
})

import { StyleSheet } from 'react-native'
import { Card } from 'touchmade/card'
import type { Design } from 'touchmade/design'
import { prepareStyles, useDesign, useStyles } from 'touchmade/design-provider'
import { RatingStars } from 'touchmade/rating-stars'
import { Text } from 'touchmade/text'

import copy from '@/copy/pottery-studio.json'

export function StudentReview() {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Card entrance="none">
      <RatingStars
        color={design.primaryInk}
        entrance="none"
        size="sm"
        value={5}
      />
      <Text style={styles.review}>{copy.review}</Text>
      <Text style={styles.student}>{copy.reviewStudent}</Text>
    </Card>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    review: {
      color: design.foreground,
      fontSize: design.bodySize,
      lineHeight: design.bodySize * 1.5,
    },
    student: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

prepareStyles(createStyles)

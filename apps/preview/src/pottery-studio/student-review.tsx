import { Card } from 'base-native/card'
import type { Design } from 'base-native/design'
import { prepareLooks, useDesign, useLooks } from 'base-native/design-provider'
import { RatingStars } from 'base-native/rating-stars'
import { Text } from 'base-native/text'
import { StyleSheet } from 'react-native'

import copy from '@/copy/pottery-studio.json'

export function StudentReview() {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <Card entrance="none">
      <RatingStars
        color={design.primaryInk}
        entrance="none"
        size="sm"
        value={5}
      />
      <Text style={looks.review}>{copy.review}</Text>
      <Text style={looks.student}>{copy.reviewStudent}</Text>
    </Card>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)

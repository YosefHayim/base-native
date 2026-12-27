import { Card } from 'base-native/card'
import { RatingStars } from 'base-native/rating-stars'
import { Text } from 'base-native/text'
import type { Theme } from 'base-native/theme'
import { prepareLooks, useLooks, useTheme } from 'base-native/theme-provider'
import { StyleSheet } from 'react-native'

import copy from '@/copy/pottery-studio.json'

export function StudentReview() {
  const looks = useLooks(describeLooks)
  const theme = useTheme()

  return (
    <Card entrance="none">
      <RatingStars
        color={theme.primaryInk}
        entrance="none"
        size="sm"
        value={5}
      />
      <Text style={looks.review}>{copy.review}</Text>
      <Text style={looks.student}>{copy.reviewStudent}</Text>
    </Card>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    review: {
      color: theme.foreground,
      fontSize: theme.bodySize,
      lineHeight: theme.bodySize * 1.5,
    },
    student: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
  })

  return looks
}

prepareLooks(describeLooks)

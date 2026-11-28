import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from 'base-native/card'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/card.json'

import { FittedSample } from './sample-frame'

export function CardSample() {
  return (
    <FittedSample sampleHeight={cardSampleHeight} sampleWidth={180}>
      <Card entrance="none" style={looks.card}>
        <CardHeader>
          <CardTitle>{copy.cardTitle}</CardTitle>
          <CardDescription>{copy.cardDescription}</CardDescription>
          <CardAction>
            <Text style={looks.action}>{copy.cardAction}</Text>
          </CardAction>
        </CardHeader>
      </Card>
    </FittedSample>
  )
}

const CARD_TITLE_LINE_COUNT = 2

const cardTitleLineHeight = theme.titleSize + theme.switchInset
const cardDescriptionLineHeight = theme.labelSize + theme.switchInset

// The title and description wrap beside the action inside the 180 slot.
const cardSampleHeight =
  CARD_TITLE_LINE_COUNT * cardTitleLineHeight +
  theme.captionGap +
  6 * cardDescriptionLineHeight +
  theme.dialogPadding * 2 +
  1 * 2 +
  8

const looks = StyleSheet.create({
  card: {
    width: 180,
  },
  action: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})

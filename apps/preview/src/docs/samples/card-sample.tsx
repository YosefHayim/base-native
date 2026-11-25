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
    <FittedSample sampleHeight={cardSampleHeight} sampleWidth={cardSampleWidth}>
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

const cardBorderWidth = 1
const cardSampleWidth = 180
const cardTitleLineCount = 2
const cardDescriptionLineCount = 6
const cardSampleSlack = 8
const cardTitleLineHeight = theme.titleSize + theme.switchInset
const cardDescriptionLineHeight = theme.labelSize + theme.switchInset

// The title and description wrap beside the action inside the 180 slot.
const cardSampleHeight =
  cardTitleLineCount * cardTitleLineHeight +
  theme.captionGap +
  cardDescriptionLineCount * cardDescriptionLineHeight +
  theme.dialogPadding * 2 +
  cardBorderWidth * 2 +
  cardSampleSlack

const looks = StyleSheet.create({
  card: {
    width: cardSampleWidth,
  },
  action: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from 'base-native/card'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/card.json'

import { FittedSample } from './sample-frame'

export function CardSample() {
  return (
    <FittedSample sampleHeight={cardSampleHeight} sampleWidth={cardSampleWidth}>
      <View style={looks.page}>
        <Card entrance="none">
          <CardHeader>
            <CardTitle>{copy.cardTitle}</CardTitle>
            <CardDescription>{shortDescription}</CardDescription>
          </CardHeader>

          <CardContent>
            <Text style={looks.message}>Notes are ready to share.</Text>
          </CardContent>
        </Card>
      </View>
    </FittedSample>
  )
}

const shortDescription = 'Since last check-in.'
const cardSampleWidth = 260
const cardSampleHeight = 168

const looks = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

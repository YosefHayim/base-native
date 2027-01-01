import { StyleSheet, Text, View } from 'react-native'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from 'touchmade/card'
import { design } from 'touchmade/design'

import copy from '@/copy/card.json'

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function CardCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={cardCardPictureHeight}
      cardPictureWidth={cardCardPictureWidth}
    >
      <View style={styles.page}>
        <Card entrance="none">
          <CardHeader>
            <CardTitle>{copy.cardTitle}</CardTitle>
            <CardDescription>{shortDescription}</CardDescription>
          </CardHeader>

          <CardContent>
            <Text style={styles.message}>Notes are ready to share.</Text>
          </CardContent>
        </Card>
      </View>
    </FittedCardPicture>
  )
}

const shortDescription = 'Since last check-in.'
const cardCardPictureWidth = 260
const cardCardPictureHeight = 168

const styles = StyleSheet.create({
  page: {
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})

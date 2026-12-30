import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { FittedCardPicture } from './card-picture-frame'

interface ClippedCardPictureProps {
  children: ReactNode
  cardPictureWidth?: number
}

export const clippedCardPictureWidth = 280

const clippedCardPictureHeight = 196

export function ClippedCardPicture({
  children,
  cardPictureWidth = clippedCardPictureWidth,
}: ClippedCardPictureProps) {
  const widthLook = { width: cardPictureWidth }

  return (
    <FittedCardPicture
      cardPictureHeight={clippedCardPictureHeight}
      cardPictureWidth={cardPictureWidth}
    >
      <View style={[styles.clip, widthLook]}>{children}</View>
    </FittedCardPicture>
  )
}

const styles = StyleSheet.create({
  clip: {
    height: clippedCardPictureHeight,
    overflow: 'hidden',
  },
})

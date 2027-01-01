import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'

interface CardPictureFrameProps {
  children: ReactNode
}

interface FittedCardPictureProps {
  children: ReactNode
  cardPictureHeight: number
  cardPictureWidth: number
}

export function CardPictureFrame({ children }: CardPictureFrameProps) {
  return (
    <View pointerEvents="none" style={styles.frame}>
      <View style={styles.slot}>{children}</View>
    </View>
  )
}

export function FittedCardPicture({
  children,
  cardPictureHeight,
  cardPictureWidth,
}: FittedCardPictureProps) {
  const fittedScale = pickFittedScale(cardPictureWidth, cardPictureHeight)

  const fittedLook = {
    height: cardPictureHeight,
    transform: [{ scale: fittedScale }],
    width: cardPictureWidth,
  }

  return <View style={fittedLook}>{children}</View>
}

const slotWidth = 240
const slotHeight = 168
const frameHeight = 200
const fullScale = 1

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    height: frameHeight,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: design.background,
  },
  slot: {
    width: slotWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

function pickFittedScale(
  cardPictureWidth: number,
  cardPictureHeight: number,
): number {
  const widthScale = slotWidth / cardPictureWidth
  const heightScale = slotHeight / cardPictureHeight

  return Math.min(fullScale, widthScale, heightScale)
}

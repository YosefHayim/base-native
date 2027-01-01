import { createContext, type ReactNode, useContext, useEffect } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { pickImportance } from '../../device/screen-reader-reach'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import {
  type CardPlace,
  type CarouselRoom,
  FURTHEST_DISTANCE,
  placeCard,
} from './places'

interface CardShare {
  isInFront: boolean
  nameFrontCard: (name: string) => void
}

const SharedCard = createContext<CardShare | null>(null)

interface DeepCarouselCardProps {
  // What a screen reader calls the card.
  label: string
  children: ReactNode
}

export function DeepCarouselCard({ label, children }: DeepCarouselCardProps) {
  const styles = useStyles(createStyles)
  const share = useContext(SharedCard)

  if (share == null) {
    throw new Error('DeepCarouselCard must sit inside DeepCarousel')
  }

  const { isInFront, nameFrontCard } = share

  useEffect(
    function tellName() {
      if (isInFront) {
        nameFrontCard(label)
      }
    },
    [isInFront, label, nameFrontCard],
  )

  return (
    <View aria-label={label} role="group" style={styles.card}>
      {children}
    </View>
  )
}

interface CardInDepthProps extends CarouselRoom {
  cardNumber: number
  height: number
  // The number of the card in front, with everything in between on the way.
  place: Animated.Value
  // The card that is the closest to the front right now.
  nearestNumber: number
  isInFront: boolean
  onBringToFront: (cardNumber: number) => void
  nameFrontCard: (name: string) => void
  children: ReactNode
}

export function CardInDepth({
  cardNumber,
  height,
  place,
  nearestNumber,
  isInFront,
  frameWidth,
  cardWidth,
  onBringToFront,
  nameFrontCard,
  children,
}: CardInDepthProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const distance = Math.abs(cardNumber - nearestNumber)

  // What nobody can see costs nothing.
  if (distance > FURTHEST_DISTANCE) {
    return null
  }

  function handleBringToFront() {
    onBringToFront(cardNumber)
  }

  function follow(readAmount: (cardPlace: CardPlace) => number) {
    return place.interpolate({
      inputRange: DISTANCES.map(function countFromCard(step) {
        return cardNumber + step
      }),
      outputRange: DISTANCES.map(function readStep(step) {
        return readAmount(placeCard(-step, { frameWidth, cardWidth }))
      }),
      extrapolate: 'clamp',
    })
  }

  let endward = 1

  if (isRightToLeft) {
    endward = -1
  }

  const translateX = follow(function readShift({ shift }) {
    return shift * endward
  })
  const scale = follow(function readScale(cardPlace) {
    return cardPlace.scale
  })
  const opacity = follow(function readOpacity(cardPlace) {
    return cardPlace.opacity
  })
  const veil = follow(function readVeil(cardPlace) {
    return cardPlace.veil
  })
  const turn = place.interpolate({
    inputRange: DISTANCES.map(function countFromCard(step) {
      return cardNumber + step
    }),
    outputRange: DISTANCES.map(function readTurn(step) {
      const { turnDegrees } = placeCard(-step, { frameWidth, cardWidth })

      return `${turnDegrees * endward}deg`
    }),
    extrapolate: 'clamp',
  })

  // On an iPhone, turned cards in one view cut through each other, whatever
  // their zIndex. Alone in a flat layer, a card can only lie before or behind.
  return (
    <View
      pointerEvents="box-none"
      style={[styles.layer, { zIndex: LAYERS - distance }]}
    >
      <Animated.View
        style={[
          styles.place,
          {
            start: (frameWidth - cardWidth) / 2,
            width: cardWidth,
            height,
            opacity,
            transform: [
              { perspective: EYE_DISTANCE },
              { translateX },
              { scale },
              { rotateY: turn },
            ],
          },
        ]}
      >
        <View
          accessibilityElementsHidden={isInFront == false}
          aria-hidden={isInFront == false}
          importantForAccessibility={pickImportance(isInFront == false)}
          inert={isInFront == false}
          style={styles.content}
        >
          <SharedCard value={{ isInFront, nameFrontCard }}>
            {children}
          </SharedCard>
        </View>

        <Animated.View
          aria-hidden
          pointerEvents="none"
          style={[styles.veil, { opacity: veil }]}
        />

        {isInFront == false && distance < FURTHEST_DISTANCE && (
          <Pressable
            accessibilityElementsHidden
            aria-hidden
            focusable={false}
            importantForAccessibility="no"
            onPress={handleBringToFront}
            style={styles.pressArea}
            tabIndex={-1}
          />
        )}
      </Animated.View>
    </View>
  )
}

const DISTANCES = [-3, -2, -1, 0, 1, 2, 3]
const LAYERS = 10
const EYE_DISTANCE = 900

function createStyles(design: Design) {
  const cover = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  } as const

  const styles = StyleSheet.create({
    layer: cover,
    place: {
      position: 'absolute',
      top: 0,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      boxShadow: design.panelShadow,
    },
    content: {
      flex: 1,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    card: {
      flex: 1,
    },
    veil: {
      ...cover,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    pressArea: cover,
  })

  return styles
}

prepareStyles(createStyles)

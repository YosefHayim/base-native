import { createContext, type ReactNode, useContext, useEffect } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'

import {
  type CardPlace,
  type CarouselRoom,
  FURTHEST_DISTANCE,
  placeCard,
} from './deep-carousel-places'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { useIsRightToLeft } from './shared-direction'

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
  const looks = useLooks(describeLooks)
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
    <View aria-label={label} role="group" style={looks.card}>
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
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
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

  return (
    <Animated.View
      style={[
        looks.place,
        {
          start: (frameWidth - cardWidth) / 2,
          width: cardWidth,
          height,
          zIndex: LAYERS - distance,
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
        importantForAccessibility={pickReach(isInFront)}
        inert={isInFront == false}
        style={looks.content}
      >
        <SharedCard.Provider value={{ isInFront, nameFrontCard }}>
          {children}
        </SharedCard.Provider>
      </View>

      <Animated.View
        aria-hidden
        pointerEvents="none"
        style={[looks.veil, { opacity: veil }]}
      />

      {isInFront == false && distance < FURTHEST_DISTANCE && (
        <Pressable
          accessibilityElementsHidden
          aria-hidden
          focusable={false}
          importantForAccessibility="no"
          onPress={handleBringToFront}
          style={looks.pressArea}
          tabIndex={-1}
        />
      )}
    </Animated.View>
  )
}

const DISTANCES = [-3, -2, -1, 0, 1, 2, 3]
const LAYERS = 10
const EYE_DISTANCE = 900

function pickReach(isHeard: boolean) {
  if (isHeard) {
    return 'auto'
  }

  return 'no-hide-descendants'
}

function describeLooks(design: Design) {
  const cover = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  } as const

  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)

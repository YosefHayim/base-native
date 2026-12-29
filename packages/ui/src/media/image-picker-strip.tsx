import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type ImageSourcePropType,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import {
  BAND_AMOUNTS,
  type PhotoAmounts,
  type PhotoTool,
  writeAmount,
} from './image-picker-amounts'
import { AdjustedPhoto } from './image-picker-photo'

interface PhotoStripProps {
  source: ImageSourcePropType
  amounts: PhotoAmounts
  tool: PhotoTool
  toolLabel: string
  isRightToLeft: boolean
  // A closed strip still lies under the photo, out of reach for everyone.
  isOpen: boolean
  disabled: boolean
  onPick: (amount: number) => void
}

interface StripBandProps extends PhotoStripProps {
  // Counted from the left edge of the photo.
  place: number
  bandAmount: number
}

interface SpreadingBandProps {
  // The band it grows out of, counted from the left edge of the photo.
  place: number
  photoWidth: number
  isSpread: boolean
  children: ReactNode
}

const SPREAD_MILLISECONDS = 460

// The way to find the right print in a darkroom: one photo in five strengths
// side by side, and you point at the one that looks right.
export function PhotoStrip(strip: PhotoStripProps) {
  const looks = useLooks(describeLooks)
  const bands = listBandsFromTheLeft(strip.isRightToLeft)

  return (
    <View
      accessibilityRole="radiogroup"
      aria-hidden={strip.isOpen == false}
      style={looks.strip}
    >
      {bands.map(function showBand(bandAmount, place) {
        return (
          <StripBand
            {...strip}
            bandAmount={bandAmount}
            key={bandAmount}
            place={place}
          />
        )
      })}
    </View>
  )
}

function StripBand({
  source,
  amounts,
  tool,
  toolLabel,
  isOpen,
  disabled,
  onPick,
  place,
  bandAmount,
}: StripBandProps) {
  const looks = useLooks(describeLooks)
  const isChosen = amounts[tool] == bandAmount
  const bandAmounts = { ...amounts, [tool]: bandAmount }

  function pickThis() {
    onPick(bandAmount)
  }

  // Every band shows its own part of the same photo.
  const photoPlace = {
    width: `${BAND_AMOUNTS.length * 100}%`,
    left: `${-place * 100}%`,
  } as const

  function showFace({ pressed }: PressableStateCallbackType) {
    return (
      <>
        <AdjustedPhoto
          source={source}
          style={[looks.bandPhoto, photoPlace]}
          value={bandAmounts}
        />
        {place > 0 && <View style={looks.bandEdge} />}
        {pressed && <View style={looks.pressedBand} />}
      </>
    )
  }

  return (
    <Pressable
      accessibilityLabel={`${toolLabel} ${writeAmount(bandAmount)}`}
      accessibilityRole="radio"
      accessibilityState={{ checked: isChosen, disabled }}
      aria-checked={isChosen}
      disabled={disabled || isOpen == false}
      onPress={pickThis}
      style={looks.band}
    >
      {showFace}
    </Pressable>
  )
}

// The picked band grows over the others until it is the whole photo, and goes
// back into its place when the strip opens again. A window inside a window: each
// one moves one of the two edges, and the photo in it stands still.
export function SpreadingBand({
  place,
  photoWidth,
  isSpread,
  children,
}: SpreadingBandProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()

  const [spread] = useState(function createSpread() {
    return new Animated.Value(readSpread(isSpread))
  })

  useEffect(
    function moveEdges() {
      const movement = Animated.timing(spread, {
        toValue: readSpread(isSpread),
        duration: SPREAD_MILLISECONDS * timeScale,
        easing: Easing.bezier(0.3, 0.9, 0.25, 1),
        useNativeDriver: canUseNativeDriver(),
      })

      movement.start()

      return function stopEdges() {
        movement.stop()
      }
    },
    [isSpread, spread, timeScale],
  )

  const bandWidth = photoWidth / BAND_AMOUNTS.length
  const bandLeft = bandWidth * place
  const leftToRightOfBand = photoWidth - bandLeft - bandWidth

  function moveFrom(shift: number) {
    const translateX = spread.interpolate({
      inputRange: [0, 1],
      outputRange: [shift, 0],
    })

    return { transform: [{ translateX }] }
  }

  // Gone at the very end, so the strip shows its own amount there.
  const opacity = spread.interpolate({
    inputRange: [0, 0.04, 1],
    outputRange: [0, 1, 1],
  })

  return (
    <Animated.View
      pointerEvents="none"
      style={[looks.window, { opacity }, moveFrom(bandLeft)]}
    >
      <Animated.View style={[looks.window, moveFrom(bandWidth - photoWidth)]}>
        <Animated.View style={[looks.window, moveFrom(leftToRightOfBand)]}>
          {children}
        </Animated.View>
      </Animated.View>
    </Animated.View>
  )
}

export function listBandsFromTheLeft(isRightToLeft: boolean) {
  if (isRightToLeft) {
    return [...BAND_AMOUNTS].reverse()
  }

  return BAND_AMOUNTS
}

function readSpread(isSpread: boolean) {
  if (isSpread) {
    return 1
  }

  return 0
}

const BAND_EDGE = 1.5

function describeLooks(design: Design) {
  const wholePlace = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  } as const

  const looks = StyleSheet.create({
    strip: {
      ...wholePlace,
      flexDirection: 'row',
    },
    band: {
      flex: 1,
      overflow: 'hidden',
    },
    bandPhoto: {
      position: 'absolute',
      top: 0,
      bottom: 0,
    },
    bandEdge: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      width: BAND_EDGE,
      backgroundColor: design.background,
    },
    pressedBand: {
      ...wholePlace,
      borderWidth: 2,
      borderColor: design.viewerInk,
    },
    window: {
      ...wholePlace,
      overflow: 'hidden',
    },
  })

  return looks
}

prepareLooks(describeLooks)

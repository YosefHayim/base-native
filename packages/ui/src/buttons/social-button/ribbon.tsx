import { Animated, StyleSheet } from 'react-native'

import { followClock } from './social-button-clock'
import { type BrandLights, pickLight, SoftSpot } from './social-button-light'
import { placeOnOutline } from './social-button-path'

interface RibbonProps {
  clock: Animated.Value
  width: number
  height: number
  lights: BrandLights
  // How far the light shines away from the outline. Without it the ribbon is
  // as wide as it can be, for an outline that is cut out.
  spread?: number
}

interface RibbonSpot {
  id: string
  color: string
  lag: number
  strength: number
}

interface SpotPlace {
  place: number
  side: number
  spread: number
  reach: number
}

// Soft lights follow each other around a rectangle and melt into one ribbon.
export function LightRibbon({
  clock,
  width,
  height,
  lights,
  spread,
}: RibbonProps) {
  const outline = 2 * (width + height)
  const spotDistance = (outline * RIBBON_SHARE) / SPOT_COUNT
  const roundReach = Math.max(SMALLEST_REACH, spotDistance * 1.9)
  const reach = Math.max(roundReach, spread ?? 0)
  const shownSpread = spread ?? reach

  function showSpot({ id, color, lag, strength }: RibbonSpot) {
    function readPlace(share: number) {
      return placeOnOutline({ share: share - lag, width, height })
    }

    function measureAcross(share: number) {
      return readPlace(share).across
    }

    function measureDown(share: number) {
      return readPlace(share).down
    }

    function measureWidth(share: number) {
      const { across } = readPlace(share)

      return shrinkNearEnds({
        place: across,
        side: width,
        spread: shownSpread,
        reach,
      })
    }

    function measureHeight(share: number) {
      const { down } = readPlace(share)

      return shrinkNearEnds({
        place: down,
        side: height,
        spread: shownSpread,
        reach,
      })
    }

    const spotLook = {
      top: -reach,
      left: -reach,
      opacity: strength,
      transform: [
        { translateX: followClock(clock, measureAcross) },
        { translateY: followClock(clock, measureDown) },
        { scaleX: followClock(clock, measureWidth) },
        { scaleY: followClock(clock, measureHeight) },
      ],
    }

    return (
      <Animated.View key={id} style={[styles.spot, spotLook]}>
        <SoftSpot color={color} radius={reach} />
      </Animated.View>
    )
  }

  return planRibbon(lights).map(showSpot)
}

// A light lies flat along its side of the button. Where the side ends it gets
// small, so it never shines further out than the spread.
function shrinkNearEnds({ place, side, spread, reach }: SpotPlace): number {
  const roomToEnd = Math.min(place, side - place)

  return Math.min(1, (roomToEnd + spread) / reach)
}

const SMALLEST_REACH = 13

// The rest of the border stays quiet.
const RIBBON_SHARE = 0.62

const SPOT_COUNT = 12

// The first color leads. Both ends of the ribbon fade out.
function planRibbon(lights: BrandLights): RibbonSpot[] {
  const spotsOfOneColor = SPOT_COUNT / lights.length

  return Array.from(
    { length: SPOT_COUNT },
    function planSpot(_unused, spotNumber) {
      const color = pickLight(lights, Math.floor(spotNumber / spotsOfOneColor))
      const share = (spotNumber + 0.5) / SPOT_COUNT

      return {
        id: `spot-${spotNumber}`,
        color,
        lag: share * RIBBON_SHARE,
        strength: Math.min(1, Math.sin(share * Math.PI) * 1.5),
      }
    },
  )
}

const styles = StyleSheet.create({
  spot: {
    position: 'absolute',
  },
})

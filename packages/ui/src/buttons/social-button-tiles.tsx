import { Animated, StyleSheet } from 'react-native'
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg'

import { followClock, useLoadingClock } from './social-button-clock'
import {
  type LoadingSceneProps,
  PlateSurface,
  pickLight,
  usePaintId,
} from './social-button-light'
import { easeShare, wrapShare } from './social-button-path'

interface WindowTile {
  corner: 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left'
  isRight: boolean
  isBottom: boolean
}

interface TileFaceProps {
  color: string
  height: number
  tile: WindowTile
  width: number
}

// The four panes of the window light up one after another.
export function TilesEffect({
  width,
  height,
  radius,
  paint,
}: LoadingSceneProps) {
  const clock = useLoadingClock({ milliseconds: 3600, stillAt: 0.12 })
  const tileWidth = (width - PANE_GAP) / 2
  const tileHeight = (height - PANE_GAP) / 2

  function showTile(tile: WindowTile, tileNumber: number) {
    function measureLight(share: number) {
      return measurePaneLight(share - tileNumber / WINDOW_TILES.length)
    }

    const color = pickLight(paint.lights, tileNumber)

    const tileLook = {
      left: pickSide(tile.isRight, tileWidth + PANE_GAP),
      top: pickSide(tile.isBottom, tileHeight + PANE_GAP),
      opacity: followClock(clock, measureLight),
    }

    return (
      <Animated.View key={tile.corner} style={[styles.tile, tileLook]}>
        <TileFace
          color={color}
          height={tileHeight}
          tile={tile}
          width={tileWidth}
        />
      </Animated.View>
    )
  }

  return (
    <PlateSurface paint={paint} radius={radius}>
      {WINDOW_TILES.map(showTile)}
    </PlateSurface>
  )
}

// The light comes from the corner of the window and fades toward the words.
function TileFace({ color, height, tile, width }: TileFaceProps) {
  const paintId = usePaintId()

  return (
    <Svg height={height} width={width}>
      <Defs>
        <RadialGradient
          cx={pickSide(tile.isRight, 1)}
          cy={pickSide(tile.isBottom, 1)}
          id={paintId}
          r={1}
        >
          <Stop offset="0" stopColor={color} stopOpacity={0.78} />
          <Stop offset="0.45" stopColor={color} stopOpacity={0.3} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <Rect fill={`url(#${paintId})`} height={height} width={width} />
    </Svg>
  )
}

function pickSide(isFarSide: boolean, farPlace: number): number {
  if (isFarSide) {
    return farPlace
  }

  return 0
}

// Comes up fast and leaves slowly, so two panes always share the light.
function measurePaneLight(share: number): number {
  const place = wrapShare(share)

  if (place < 0.2) {
    return RESTING_LIGHT + (1 - RESTING_LIGHT) * easeShare(place / 0.2)
  }

  if (place < 0.7) {
    return 1 - (1 - RESTING_LIGHT) * easeShare((place - 0.2) / 0.5)
  }

  return RESTING_LIGHT
}

const PANE_GAP = 1
const RESTING_LIGHT = 0.2

const WINDOW_TILES: readonly WindowTile[] = [
  { corner: 'top-left', isRight: false, isBottom: false },
  { corner: 'top-right', isRight: true, isBottom: false },
  { corner: 'bottom-right', isRight: true, isBottom: true },
  { corner: 'bottom-left', isRight: false, isBottom: true },
]

const styles = StyleSheet.create({
  tile: {
    position: 'absolute',
  },
})

import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

import type { AvatarColors } from './avatar-drawing-colors'
import { WORLD_PLACES, type WorldLand } from './avatar-worlds-drawing'
import { chooseWorld, findSunPlace } from './avatar-worlds-scene'

interface WorldDrawingProps {
  personName: string
  colors: AvatarColors
}

type Paint = 'ground' | 'light' | 'ink' | 'cool' | 'sky' | 'land'

interface Coat {
  paint: Paint
  opacity: number
}

interface Hour {
  sky: Paint
  skyTint: Coat
  halo: Coat
  sunRadius: number
  farHaze: Coat
  middleShade: Coat
  nearShade: Coat
}

const MORNING: Hour = {
  sky: 'ground',
  skyTint: { paint: 'sky', opacity: 0.2 },
  halo: { paint: 'light', opacity: 0.22 },
  sunRadius: 10,
  farHaze: { paint: 'ground', opacity: 0.55 },
  middleShade: { paint: 'light', opacity: 0.08 },
  nearShade: { paint: 'ink', opacity: 0.3 },
}

const NOON: Hour = {
  sky: 'ground',
  skyTint: { paint: 'sky', opacity: 0.55 },
  halo: { paint: 'light', opacity: 0.2 },
  sunRadius: 7.5,
  farHaze: { paint: 'ground', opacity: 0.4 },
  middleShade: { paint: 'ink', opacity: 0.05 },
  nearShade: { paint: 'ink', opacity: 0.4 },
}

const DUSK: Hour = {
  sky: 'sky',
  skyTint: { paint: 'ink', opacity: 0.08 },
  halo: { paint: 'ground', opacity: 0.2 },
  sunRadius: 13,
  farHaze: { paint: 'sky', opacity: 0.4 },
  middleShade: { paint: 'ink', opacity: 0.28 },
  nearShade: { paint: 'ink', opacity: 0.6 },
}

const NIGHT: Hour = {
  sky: 'ink',
  skyTint: { paint: 'cool', opacity: 0.45 },
  halo: { paint: 'cool', opacity: 0.14 },
  sunRadius: 10,
  farHaze: { paint: 'ink', opacity: 0.35 },
  middleShade: { paint: 'ink', opacity: 0.55 },
  nearShade: { paint: 'ink', opacity: 0.75 },
}

const HOURS = [MORNING, NOON, DUSK, NIGHT]

const MIRRORED = 'translate(96 0) scale(-1 1)'

export function WorldDrawing({ personName, colors }: WorldDrawingProps) {
  const world = chooseWorld(personName)
  const lands = WORLD_PLACES[world.place] ?? []
  const land = lands[world.shape]
  const sun = findSunPlace(world.sun)
  const coolColor = findCoolColor(colors)
  const paints = pickPaints(colors, world.hasMainLand)

  let hour = HOURS[world.hour] ?? MORNING

  // A set without a cool color would give a muddy brown night.
  if (hour == NIGHT && coolColor == undefined) {
    hour = DUSK
  }

  if (hour == NIGHT) {
    paints.land = paints.cool
  }

  let landSide = ''

  if (world.isMirrored) {
    landSide = MIRRORED
  }

  return (
    <Svg height="100%" viewBox="0 0 96 96" width="100%">
      <Rect fill={paints[hour.sky]} height={96} width={96} />
      <Rect
        fill={paints[hour.skyTint.paint]}
        fillOpacity={hour.skyTint.opacity}
        height={96}
        width={96}
      />
      <Circle
        cx={sun.x}
        cy={sun.y}
        fill={paints[hour.halo.paint]}
        fillOpacity={hour.halo.opacity}
        r={hour.sunRadius * 2.5}
      />
      <Circle
        cx={sun.x}
        cy={sun.y}
        fill={paints[hour.halo.paint]}
        fillOpacity={hour.halo.opacity}
        r={hour.sunRadius * 1.6}
      />
      <SunOrMoon hour={hour} paint={colors.light} sun={sun} />
      {land != undefined && (
        <Land hour={hour} land={land} paints={paints} transform={landSide} />
      )}
    </Svg>
  )
}

interface SunOrMoonProps {
  hour: Hour
  paint: string
  sun: { x: number; y: number }
}

function SunOrMoon({ hour, paint, sun }: SunOrMoonProps) {
  if (hour == NIGHT) {
    const crescent = drawCrescent(sun.x, sun.y)

    return <Path d={crescent} fill={paint} />
  }

  return <Circle cx={sun.x} cy={sun.y} fill={paint} r={hour.sunRadius} />
}

// The bluer of the two colors, unless even that one is brown.
function findCoolColor({ main, second }: AvatarColors) {
  let coolest = main

  if (measureWarmth(second) < measureWarmth(main)) {
    coolest = second
  }

  if (measureWarmth(coolest) > 20) {
    return undefined
  }

  return coolest
}

// How much more red than blue a color such as '#8a6f63' holds.
function measureWarmth(color: string) {
  const red = Number.parseInt(color.slice(1, 3), 16)
  const blue = Number.parseInt(color.slice(5, 7), 16)

  return red - blue
}

function pickPaints(colors: AvatarColors, hasMainLand: boolean) {
  const { ground, light, ink, main, second } = colors
  const cool = findCoolColor(colors) ?? ink

  if (hasMainLand) {
    return { ground, light, ink, cool, land: main, sky: second }
  }

  return { ground, light, ink, cool, land: second, sky: main }
}

function drawCrescent(centerX: number, centerY: number) {
  return `M${centerX} ${centerY - 10}a10 10 0 1 0 10 10a8 8 0 0 1 -10 -10Z`
}

interface LandProps {
  land: WorldLand
  hour: Hour
  paints: Record<Paint, string>
  transform: string
}

function Land({ land, hour, paints, transform }: LandProps) {
  const showsDetail =
    land.detail != '' && (!land.isOnlyAtNight || hour == NIGHT)
  const layers = [
    { depth: 'far', path: land.far, coat: hour.farHaze },
    { depth: 'middle', path: land.middle, coat: hour.middleShade },
    { depth: 'near', path: land.near, coat: hour.nearShade },
  ]

  return (
    <>
      {layers.map(function drawLayer(layer) {
        let fill = paints.land
        let coat = layer.coat

        if (layer.depth == 'middle' && land.isWater) {
          fill = paints.cool
        }

        // Ink alone would leave the water of a brown set black by day.
        if (fill == paints.ink) {
          coat = { paint: 'light', opacity: 0.45 }
        }

        return (
          <G key={layer.depth} transform={transform}>
            <Path d={layer.path} fill={fill} />
            <Path
              d={layer.path}
              fill={paints[coat.paint]}
              fillOpacity={coat.opacity}
            />
          </G>
        )
      })}
      {showsDetail && (
        <G transform={transform}>
          <Path
            d={land.detail}
            fill={paints[land.detailPaint]}
            fillOpacity={land.detailOpacity}
          />
        </G>
      )}
    </>
  )
}

import { Circle, G, Path } from 'react-native-svg'
import type { Design } from '../design/design'
import {
  blend,
  type GrownBloom,
  type GrownLeaf,
  growBloom,
  growLeaf,
  growSeedLeaves,
  growTipLeaves,
  measureDroop,
  shareBetween,
  writeStemPath,
} from './habit-garden-growth'
import {
  type FlowerShape,
  type HabitPlantKind,
  type LeafShape,
  type PlantDesign,
  roundLeaf,
} from './habit-garden-plants'

export type HabitGardenVariant = 'natural' | 'ink'

export interface PlantInks {
  stem: string
  leafLight: string
  leafShade: string
  leafLine: string
  leafTired: string
  petalLight: string
  petalShade: string
  petalLine: string
  cone: string
  coneLine: string
  root: string
  seed: string
}

interface PlantDrawingProps {
  plantDesign: PlantDesign
  growth: number
  missedDays: number
  inks: PlantInks
}

interface LeafDrawingProps {
  leaf: GrownLeaf
  shape: LeafShape
  inks: PlantInks
}

interface BloomDrawingProps {
  bloom: GrownBloom
  size: number
  flower: FlowerShape
  inks: PlantInks
}

interface RootDrawingProps {
  growth: number
  inks: PlantInks
}

export function PlantAboveGround({
  plantDesign,
  growth,
  missedDays,
  inks,
}: PlantDrawingProps) {
  const plant = { plantDesign, growth }

  if (growth <= 0) {
    return null
  }

  return (
    <G>
      {plantDesign.blooms.map(function drawNeck(bloom) {
        return (
          <Path
            d={growBloom(bloom, plant).neckPath}
            fill="none"
            key={`${bloom.at}-${bloom.side}`}
            stroke={inks.stem}
            strokeLinecap="round"
            strokeWidth={pickNeckWidth(bloom.at)}
          />
        )
      })}

      <Path
        d={writeStemPath(plant)}
        fill="none"
        stroke={inks.stem}
        strokeLinecap="round"
        strokeWidth={STEM_WIDTH}
      />

      {growTipLeaves(plant).map(function drawTipLeaf(leaf) {
        return (
          <LeafDrawing
            inks={inks}
            key={leaf.side}
            leaf={leaf}
            shape={roundLeaf}
          />
        )
      })}

      {growSeedLeaves(plant, missedDays).map(function drawSeedLeaf(leaf) {
        return (
          <LeafDrawing
            inks={inks}
            key={leaf.side}
            leaf={leaf}
            shape={roundLeaf}
          />
        )
      })}

      {plantDesign.leaves.map(function drawLeaf(leaf, leafIndex) {
        const droopShare = measureDroop(
          missedDays,
          leafIndex,
          plantDesign.leaves.length,
        )

        return (
          <LeafDrawing
            inks={inks}
            key={leaf.at}
            leaf={growLeaf(leaf, plant, droopShare)}
            shape={plantDesign.leafShape}
          />
        )
      })}

      {plantDesign.blooms.map(function drawBloom(bloom) {
        return (
          <BloomDrawing
            bloom={growBloom(bloom, plant)}
            flower={plantDesign.flower}
            inks={inks}
            key={`${bloom.at}-${bloom.side}`}
            size={bloom.size}
          />
        )
      })}
    </G>
  )
}

export function PlantBelowGround({ growth, inks }: RootDrawingProps) {
  const rootShare = Math.sqrt(shareBetween(growth, 0, 1.4))
  const seedOpacity = 1 - shareBetween(growth, 0.05, 0.4)
  const rootSize = blend(0, 1, rootShare)

  return (
    <G>
      {rootSize > 0 && (
        <G transform={`scale(${rootSize})`}>
          <Path
            d={ROOT_PATH}
            fill="none"
            stroke={inks.root}
            strokeLinecap="round"
            strokeWidth={1.1 / rootSize}
          />
          <Path
            d={FINE_ROOT_PATH}
            fill="none"
            stroke={inks.root}
            strokeLinecap="round"
            strokeWidth={0.6 / rootSize}
          />
        </G>
      )}

      <G opacity={seedOpacity} transform="translate(0 11) rotate(-24)">
        <Path d="M-6 0C-6 -5 3 -5.4 7 0C3 5.4 -6 5 -6 0Z" fill={inks.seed} />
        <Path
          d="M-3.4 -1.2C-1.6 -2.8 1.4 -2.8 3.4 -1.4"
          fill="none"
          stroke={inks.leafLight}
          strokeLinecap="round"
          strokeWidth={0.8}
        />
      </G>
    </G>
  )
}

function LeafDrawing({ leaf, shape, inks }: LeafDrawingProps) {
  const { x, y, side, length, degrees, droopShare } = leaf
  const size = length / DRAWN_LENGTH

  if (size == 0) {
    return null
  }

  const place = `translate(${x} ${y}) scale(${size * side} ${size})`

  return (
    <G transform={`${place} rotate(${degrees})`}>
      <Path d={shape.lower} fill={inks.leafShade} />
      <Path d={shape.upper} fill={inks.leafLight} />
      <Path
        d={`${shape.upper}${shape.lower}`}
        fill={inks.leafTired}
        opacity={droopShare * 0.6}
      />
      <Path
        d={`${shape.upper}${shape.lower}${shape.veins}`}
        fill="none"
        stroke={inks.leafLine}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={LINE_WIDTH / size}
      />
    </G>
  )
}

function BloomDrawing({ bloom, size, flower, inks }: BloomDrawingProps) {
  const { x, y, degrees, budSize, openShare } = bloom
  const headSize = (size / DRAWN_LENGTH) * budSize

  if (headSize == 0) {
    return null
  }

  const petalLength = blend(0.62, 1, openShare)
  const petalWidth = blend(0.42, 1, openShare)
  const petalSpread = blend(0.06, 1, openShare)
  const flatness = blend(1, flower.openFlatness, openShare)
  const cupSize = blend(1, flower.openCupSize, openShare)
  const lineWidth = LINE_WIDTH / headSize

  return (
    <G transform={`translate(${x} ${y}) rotate(${degrees}) scale(${headSize})`}>
      <G transform={`scale(1 ${flatness})`}>
        {flower.petals.map(function drawPetal(petal) {
          const petalSize = petalLength * petal.length
          const turn = petal.degrees * petalSpread

          return (
            <G
              key={petal.degrees}
              transform={`rotate(${turn}) scale(${petalSize * petalWidth} ${petalSize})`}
            >
              <Path
                d={flower.petal}
                fill={pickPetalInk(petal.isBehind, inks)}
                stroke={inks.petalLine}
                strokeLinejoin="round"
                strokeWidth={lineWidth}
              />
              <Path
                d={flower.petalLine}
                fill="none"
                opacity={openShare}
                stroke={inks.petalLine}
                strokeLinecap="round"
                strokeWidth={lineWidth}
              />
            </G>
          )
        })}
      </G>

      {flower.hasCone && (
        <G opacity={openShare}>
          <Path
            d="M-30 4C-32 -30 -16 -44 0 -44C16 -44 32 -30 30 4C18 16 -18 16 -30 4Z"
            fill={inks.cone}
          />
          {CONE_DOTS.map(function drawConeDot(dot) {
            return (
              <Circle
                cx={dot.x}
                cy={dot.y}
                fill={inks.coneLine}
                key={`${dot.x} ${dot.y}`}
                r={2.6}
              />
            )
          })}
        </G>
      )}

      {cupSize > 0 && (
        <G transform={`scale(${cupSize})`}>
          <Path
            d="M0 5C-24 4 -27 -34 -2 -60C27 -34 24 4 0 5Z"
            fill={inks.leafLight}
          />
          <Path
            d="M0 5C24 4 27 -34 -2 -60C8 -34 8 -14 0 5Z"
            fill={inks.leafShade}
          />
          <Path
            d="M0 5C-24 4 -27 -34 -2 -60C27 -34 24 4 0 5ZM0 5C8 -14 8 -34 -2 -60"
            fill="none"
            stroke={inks.leafLine}
            strokeLinejoin="round"
            strokeWidth={lineWidth}
          />
        </G>
      )}
    </G>
  )
}

const DRAWN_LENGTH = 100
const LINE_WIDTH = 0.7
const STEM_WIDTH = 2

const ROOT_PATH =
  'M0 -4C2 6 -3 14 1 24C3 30 0 34 2 40M0 8C-8 11 -14 18 -24 20M0 15C8 17 13 25 23 27'

const FINE_ROOT_PATH =
  'M-10 14C-13 20 -13 24 -17 29M-17 18C-22 17 -27 19 -33 17M10 20C13 25 12 30 15 35M17 25C22 23 27 25 32 22M0 24C-5 27 -6 32 -10 36M1 5C8 6 13 10 20 10'

const CONE_DOTS = [
  { x: -12, y: -30 },
  { x: 0, y: -35 },
  { x: 12, y: -30 },
  { x: -19, y: -17 },
  { x: -6, y: -20 },
  { x: 7, y: -20 },
  { x: 19, y: -17 },
  { x: -21, y: -3 },
  { x: -10, y: -5 },
  { x: 0, y: -6 },
  { x: 10, y: -5 },
  { x: 21, y: -3 },
]

// Leaves and petals keep the colors of real plants in light and dark.
const LEAF_INKS = {
  stem: '#67876a',
  leafLight: '#a7bd9d',
  leafShade: '#86a283',
  leafLine: '#55765b',
  leafTired: '#d8bd7a',
  root: '#a08c72',
  seed: '#8a6b4c',
}

const PETAL_INKS = {
  poppy: {
    petalLight: '#e8836a',
    petalShade: '#cf6049',
    petalLine: '#a8442f',
  },
  bellflower: {
    petalLight: '#a3aee0',
    petalShade: '#7f8cc8',
    petalLine: '#5c69a8',
  },
  daisy: {
    petalLight: '#f0c560',
    petalShade: '#dfa93c',
    petalLine: '#b47f1e',
  },
  tulip: {
    petalLight: '#e9a9bd',
    petalShade: '#d4819c',
    petalLine: '#ad5876',
  },
}

const CONE_INKS = { cone: '#6e4a31', coneLine: '#b98852' }

export function pickPlantInks(
  variant: HabitGardenVariant,
  kind: HabitPlantKind,
  design: Design,
): PlantInks {
  switch (variant) {
    case 'natural':
      return { ...LEAF_INKS, ...PETAL_INKS[kind], ...CONE_INKS }

    case 'ink':
      return {
        stem: design.foreground,
        leafLight: design.background,
        leafShade: design.switchTrack,
        leafLine: design.foreground,
        leafTired: design.background,
        petalLight: design.primaryInk,
        petalShade: design.primaryInk,
        petalLine: design.background,
        cone: design.background,
        coneLine: design.primaryInk,
        root: design.mutedForeground,
        seed: design.foreground,
      }
  }
}

// The flower at the top carries on the stem, the others sit on finer ones.
function pickNeckWidth(at: number): number {
  if (at == 1) {
    return STEM_WIDTH
  }

  return 1.4
}

function pickPetalInk(isBehind: boolean, inks: PlantInks): string {
  if (isBehind) {
    return inks.petalShade
  }

  return inks.petalLight
}

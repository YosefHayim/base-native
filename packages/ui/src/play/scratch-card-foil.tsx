import { memo, useId } from 'react'
import { Platform } from 'react-native'
import Svg, {
  Defs,
  Text as FoilWords,
  G,
  LinearGradient,
  Mask,
  Path,
  Rect,
  Stop,
} from 'react-native-svg'
import type { Design } from '../design/design'
import { useDesign } from '../design/design-provider'
import { FOIL_SIZE } from './scratch-card-grid'

export type ScratchCardVariant = 'secondary' | 'primary'

interface ScratchFoilProps {
  label: string
  variant: ScratchCardVariant
  scratches: string
  coinWidth: number
}

interface FoilFaceProps {
  label: string
  variant: ScratchCardVariant
}

interface HolesMaskProps {
  id: string
  scratches: string
  coinWidth: number
}

export function ScratchFoil({
  label,
  variant,
  scratches,
  coinWidth,
}: ScratchFoilProps) {
  // A paint address breaks on the colons that useId puts in.
  const holesId = `scratch-card-holes-${useId().replaceAll(':', '')}`

  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox={`0 0 ${FOIL_SIZE.width} ${FOIL_SIZE.height}`}
      width="100%"
    >
      <Defs>
        <HolesMask coinWidth={coinWidth} id={holesId} scratches={scratches} />
      </Defs>

      <G mask={`url(#${holesId})`}>
        <FoilFace label={label} variant={variant} />
      </G>
    </Svg>
  )
}

// White keeps the foil, black takes it away. Each wider line is lighter, so the
// edge of the foil gets thin instead of ending sharply.
function HolesMask({ id, scratches, coinWidth }: HolesMaskProps) {
  return (
    <Mask
      height={FOIL_SIZE.height}
      id={id}
      maskUnits="userSpaceOnUse"
      width={FOIL_SIZE.width}
      x={0}
      y={0}
    >
      <Rect
        fill={KEEPS_FOIL}
        height={FOIL_SIZE.height}
        width={FOIL_SIZE.width}
      />
      <G
        fill="none"
        stroke={TAKES_FOIL}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d={scratches} strokeWidth={coinWidth - 1} />
        <Path d={scratches} strokeOpacity={0.45} strokeWidth={coinWidth + 1} />
        <Path d={scratches} strokeOpacity={0.25} strokeWidth={coinWidth + 3} />
      </G>
    </Mask>
  )
}

// The drawing never changes while a finger scratches, so it is drawn once.
const FoilFace = memo(function FoilFace({ label, variant }: FoilFaceProps) {
  const design = useDesign()
  const colors = pickFoilColors(variant, design)
  const sheenId = `scratch-card-sheen-${useId().replaceAll(':', '')}`

  return (
    <G>
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={sheenId}
          x1={FOIL_SIZE.width / 2 - 170}
          x2={FOIL_SIZE.width / 2 + 170}
          y1={FOIL_SIZE.height / 2 - 110}
          y2={FOIL_SIZE.height / 2 + 110}
        >
          <Stop offset={0} stopColor={SHEEN} stopOpacity={0.05} />
          <Stop offset={0.32} stopColor={SHEEN} stopOpacity={colors.sheen} />
          <Stop offset={0.55} stopColor={SHEEN} stopOpacity={0.08} />
          <Stop
            offset={0.78}
            stopColor={SHEEN}
            stopOpacity={colors.sheen * 0.7}
          />
          <Stop offset={1} stopColor={SHEEN} stopOpacity={0} />
        </LinearGradient>
      </Defs>

      <Rect
        fill={colors.foil}
        height={FOIL_SIZE.height}
        width={FOIL_SIZE.width}
      />
      <Rect
        fill={`url(#${sheenId})`}
        height={FOIL_SIZE.height}
        width={FOIL_SIZE.width}
      />

      <G fill="none" stroke={colors.ink} strokeWidth={0.6}>
        <Path d={WAVES} strokeOpacity={0.2} />
        <Path d={ROSETTE} strokeOpacity={0.45} />
      </G>

      <FoilWords
        fill={colors.ink}
        fontFamily={WORDS_FONT}
        fontSize={13}
        fontWeight="600"
        textAnchor="middle"
        x={FOIL_SIZE.width / 2}
        y={FOIL_SIZE.height / 2 + 5}
      >
        {label}
      </FoilWords>
    </G>
  )
})

const KEEPS_FOIL = '#ffffff'
const TAKES_FOIL = '#000000'
const SHEEN = '#ffffff'

const WAVE_GAP = 5
const WAVE_LENGTH = 64
const WAVE_HEIGHT = 14
const WAVE_SHIFT = 4

const PETAL_COUNT = 45
const PETAL_LENGTH = 74
const PETAL_WIDTH = 50

// Words in a drawing do not take the font of the app on the web.
const WORDS_FONT = Platform.select({ web: 'system-ui, sans-serif' })

const WAVES = drawWaves()
const ROSETTE = drawRosette()

// Two sets of the same wave, one leaning each way, cross like the lines on a
// banknote.
function drawWaves(): string {
  const lineCount = FOIL_SIZE.height / WAVE_GAP
  const waveCount = Math.ceil(FOIL_SIZE.width / WAVE_LENGTH) + 1
  const furtherWaves = `t${WAVE_LENGTH / 2} 0`.repeat(waveCount * 2 - 1)
  const wave = `q${WAVE_LENGTH / 4} ${WAVE_HEIGHT} ${WAVE_LENGTH / 2} 0${furtherWaves}`

  const waveLines = Array.from({ length: lineCount }).map(
    function drawCrossingLines(_emptyLine, lineNumber) {
      const down = lineNumber * WAVE_GAP
      const shift = (lineNumber * WAVE_SHIFT) % WAVE_LENGTH

      return `M${-shift} ${down}${wave}M${shift - WAVE_LENGTH} ${down}${wave}`
    },
  )

  return waveLines.join('')
}

// One ellipse, turned a little further each time around the middle.
function drawRosette(): string {
  const middleX = FOIL_SIZE.width / 2
  const middleY = FOIL_SIZE.height / 2

  const petals = Array.from({ length: PETAL_COUNT }).map(
    function drawPetal(_emptyPetal, petalNumber) {
      const degrees = (petalNumber * 180) / PETAL_COUNT
      const angle = (degrees * Math.PI) / 180
      const across = Math.round(Math.cos(angle) * PETAL_LENGTH * 10) / 10
      const down = Math.round(Math.sin(angle) * PETAL_LENGTH * 10) / 10
      const shape = `${PETAL_LENGTH} ${PETAL_WIDTH} ${degrees}`

      return [
        `M${middleX - across} ${middleY - down}`,
        `a${shape} 1 0 ${across * 2} ${down * 2}`,
        `a${shape} 1 0 ${-across * 2} ${-down * 2}`,
      ].join('')
    },
  )

  return petals.join('')
}

export function pickFoilColors(variant: ScratchCardVariant, design: Design) {
  switch (variant) {
    case 'secondary':
      return { foil: design.switchTrack, ink: design.foreground, sheen: 0.55 }

    case 'primary':
      return {
        foil: design.primary,
        ink: design.primaryForeground,
        sheen: 0.22,
      }
  }
}

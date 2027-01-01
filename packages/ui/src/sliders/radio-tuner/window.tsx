import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { LIGHT, SHADE } from '../../design/light-and-shade'
import { Text } from '../../words-and-labels/text/text'
import {
  listNearLines,
  readLineValue,
  type TunerScale,
  type TunerStation,
} from './scale'

export const LINE_GAP = 7

interface TunerLampProps {
  signal: number
}

interface TunerStripProps {
  position: number
  scale: TunerScale
  stations: readonly TunerStation[]
  majorEvery: number
  width: number
  isRightToLeft: boolean
  formatMark: (position: number) => string
}

interface NoisyNameProps {
  name: string
  signal: number
  // Another place on the scale tears the letters another way.
  noisePlace: number
  isMotionReduced: boolean
}

// The light behind the glass. It wakes up as a station comes in.
export function TunerLamp({ signal }: TunerLampProps) {
  const styles = useStyles(createStyles)
  const lampId = useId()
  const shadeId = useId()
  const glassId = useId()

  return (
    <View aria-hidden={true} style={styles.fill}>
      <Svg
        height="100%"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
        width="100%"
      >
        <Defs>
          <RadialGradient cx="0.5" cy="0.6" id={shadeId} r="0.72">
            <Stop offset="0.25" stopColor={SHADE} stopOpacity={0} />
            <Stop offset="0.65" stopColor={SHADE} stopOpacity={0.035} />
            <Stop offset="1" stopColor={SHADE} stopOpacity={0.1} />
          </RadialGradient>
          <RadialGradient cx="0.5" cy="0.66" id={lampId} r="0.62">
            <Stop offset="0" stopColor={LIGHT} stopOpacity={0.3} />
            <Stop offset="0.45" stopColor={LIGHT} stopOpacity={0.09} />
            <Stop offset="1" stopColor={LIGHT} stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id={glassId} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={LIGHT} stopOpacity={0.09} />
            <Stop offset="1" stopColor={LIGHT} stopOpacity={0.01} />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${shadeId})`} height={100} width={100} />
        <Rect
          fill={`url(#${lampId})`}
          height={100}
          opacity={0.45 + signal * 0.55}
          width={100}
        />
        <Rect fill={`url(#${glassId})`} height={42} width={100} />
      </Svg>
    </View>
  )
}

export function TunerStrip({
  position,
  scale,
  stations,
  majorEvery,
  width,
  isRightToLeft,
  formatMark,
}: TunerStripProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const middle = width / 2

  const lines = listNearLines({
    position,
    scale,
    marksAside: Math.ceil(middle / LINE_GAP) + majorEvery,
  })

  const longLines = lines.filter(function isLongLine(line) {
    return line % majorEvery == 0
  })

  function readShift(place: number) {
    const shift = ((place - position) / scale.step) * LINE_GAP

    if (isRightToLeft) {
      return -shift
    }

    return shift
  }

  return (
    <View style={styles.strip}>
      <Svg height={STRIP_HEIGHT} width={width}>
        {lines.map(function drawLine(line) {
          const shift = readShift(readLineValue(line, scale.step))
          const halfLength = readHalfLength(line, majorEvery) + readSwell(shift)

          return (
            <Line
              key={line}
              opacity={readLight(shift, middle) * 0.62}
              stroke={design.foreground}
              strokeLinecap="round"
              strokeWidth={1.25}
              x1={middle + shift}
              x2={middle + shift}
              y1={AXIS - halfLength}
              y2={AXIS + halfLength}
            />
          )
        })}

        {stations.map(function drawStation(station) {
          const shift = readShift(station.position)

          if (Math.abs(shift) > middle) {
            return null
          }

          return (
            <Circle
              cx={middle + shift}
              cy={STATION_DOT}
              fill={design.primary}
              key={station.id}
              opacity={readLight(shift, middle)}
              r={2.5}
            />
          )
        })}

        <Line
          opacity={0.14}
          stroke={SHADE}
          strokeLinecap="round"
          strokeWidth={3}
          x1={middle + 2}
          x2={middle + 2}
          y1={NEEDLE_TOP + 2}
          y2={NEEDLE_END + 2}
        />
        <Line
          stroke={design.primary}
          strokeLinecap="round"
          strokeWidth={2.5}
          x1={middle}
          x2={middle}
          y1={NEEDLE_TOP}
          y2={NEEDLE_END}
        />
      </Svg>

      <View style={styles.numbers}>
        {longLines.map(function writeNumber(line) {
          const lineValue = readLineValue(line, scale.step)
          const shift = readShift(lineValue)
          const place = {
            // Gone before the edge of the window could cut it.
            opacity: readLight(shift, middle - NUMBER_WIDTH / 4),
            transform: [{ translateX: shift }],
          }

          return (
            <Text
              key={line}
              maxFontSizeMultiplier={1}
              numberOfLines={1}
              style={[styles.number, place]}
            >
              {formatMark(lineValue)}
            </Text>
          )
        })}
      </View>
    </View>
  )
}

// The name lies in thin bands. Without a signal every band stands somewhere else,
// like a picture on a bad antenna, and they slide together as the station comes.
export function NoisyName({
  name,
  signal,
  noisePlace,
  isMotionReduced,
}: NoisyNameProps) {
  const styles = useStyles(createStyles)
  const clearness = { opacity: 0.2 + signal * 0.8 }

  if (isMotionReduced || signal > 0.985) {
    return (
      <Text
        maxFontSizeMultiplier={1}
        numberOfLines={1}
        style={[styles.name, clearness]}
      >
        {name}
      </Text>
    )
  }

  return (
    <View style={[styles.bands, clearness]}>
      {BANDS.map(function showBand(band) {
        const wideWave = Math.sin(band * 0.55 + noisePlace * 0.7)
        const fineWave = Math.sin(band * 2.3 - noisePlace * 1.9) * 0.12
        const noise = (1 - signal) * MOST_SLIP
        const slip = (wideWave + fineWave) * noise
        const bandPlace = { top: band * BAND_HEIGHT }
        const nameShift = {
          marginTop: -band * BAND_HEIGHT,
          transform: [{ translateX: slip }],
        }

        return (
          <View key={band} style={[styles.band, bandPlace]}>
            <Text
              maxFontSizeMultiplier={1}
              numberOfLines={1}
              style={[styles.name, nameShift]}
            >
              {name}
            </Text>
          </View>
        )
      })}
    </View>
  )
}

const STRIP_HEIGHT = 84
const AXIS = 46
const STATION_DOT = 8
const NEEDLE_TOP = 14
const NEEDLE_END = 80
const NUMBER_WIDTH = 72
const SWELL_WIDTH = 46

const NAME_HEIGHT = 40
const BAND_HEIGHT = 4
const MOST_SLIP = 20
const BANDS = Array.from(
  { length: NAME_HEIGHT / BAND_HEIGHT },
  function countBand(_, band) {
    return band
  },
)

function readHalfLength(line: number, majorEvery: number): number {
  if (line % majorEvery == 0) {
    return 15
  }

  if (line % (majorEvery / 2) == 0) {
    return 10
  }

  return 6
}

// The lines rise under the needle, like a wave that it wakes.
function readSwell(shift: number): number {
  const nearness = Math.max(1 - Math.abs(shift) / SWELL_WIDTH, 0)

  return nearness * nearness * 11
}

function readLight(shift: number, middle: number): number {
  const away = Math.min(Math.abs(shift) / middle, 1)

  return 1 - away * away
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    fill: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    strip: {
      gap: 8,
    },
    numbers: {
      height: 18,
      overflow: 'hidden',
    },
    number: {
      position: 'absolute',
      top: 0,
      start: '50%',
      width: NUMBER_WIDTH,
      marginStart: -NUMBER_WIDTH / 2,
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 18,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    name: {
      height: NAME_HEIGHT,
      color: design.foreground,
      fontSize: 28,
      lineHeight: NAME_HEIGHT,
      fontWeight: '600',
      letterSpacing: -0.7,
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    bands: {
      height: NAME_HEIGHT,
      alignSelf: 'stretch',
    },
    band: {
      position: 'absolute',
      start: 0,
      end: 0,
      height: BAND_HEIGHT,
      overflow: 'hidden',
    },
  })

  return styles
}

prepareStyles(createStyles)

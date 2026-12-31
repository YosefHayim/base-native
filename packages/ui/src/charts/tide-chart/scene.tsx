import { useId } from 'react'
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import { MINUTES_IN_DAY } from '../../dates-and-times/time-units'
import { measureSunHeight } from '../../maps-and-places/sun-path/day'
import {
  NIGHT_INK,
  pickSkyLight,
  SKY_WHITE,
  type SkyLight,
} from '../../maps-and-places/sun-path/light'
import { Text } from '../../words-and-labels/text/text'
import {
  readTideHeight,
  readTideMovement,
  type TideScale,
  type TideStretch,
  type TideTurn,
} from './heights'

export interface TideSceneSize {
  height: number
  // The lines that the lowest and the highest mark of the staff stand on.
  lowLine: number
  highLine: number
}

interface TideSceneProps {
  size: TideSceneSize
  minute: number
  stretches: readonly TideStretch[]
  turns: readonly TideTurn[]
  scale: TideScale
  sunrise: number | undefined
  sunset: number | undefined
  isMirrored: boolean
  writeMark: (height: number) => string
}

interface TideCurveProps {
  size: TideSceneSize
  stretches: readonly TideStretch[]
  turns: readonly TideTurn[]
  scale: TideScale
  waterLine: number | null
  light: SkyLight
}

interface WaterProps {
  height: number
  waterLine: number
  minute: number
  light: SkyLight
}

interface StaffMarksProps {
  size: TideSceneSize
  scale: TideScale
  waterLine: number | null
  writeMark: (height: number) => string
}

interface BuoyProps {
  isLit: boolean
}

export const DAY_MARGIN = 16
// The staff stands after midnight, so it never covers an hour of the day.
export const STAFF_ROOM = 34
const BUOY_WIDTH = 34
const BUOY_HEIGHT = 52
// The part of the buoy above the water.
const BUOY_FREEBOARD = 38
const STEEPEST_LEAN = 13
const MINUTES_BETWEEN_POINTS = 10
const WAVE_COUNT = 7
const WAVE_HEIGHT = 2.2
const WATER_WIDTH = 1000
const SUN_SIZE = 26

// The sea is a real thing with its own colors, the same in light and dark.
const SEA_TOP = '#3d8fa6'
const SEA_DEEP = '#123f5c'
const STAFF_WHITE = '#f4f1e8'
const BUOY_RED = '#d6402b'
const BUOY_LIGHT = '#ffd166'

// Everything is placed in percent of the width, so the very first picture is
// right before the phone or the browser has measured anything.
export function TideScene({
  size,
  minute,
  stretches,
  turns,
  scale,
  sunrise,
  sunset,
  isMirrored,
  writeMark,
}: TideSceneProps) {
  const sunHeight = readSunHeight(minute, sunrise, sunset)
  const light = pickSkyLight(sunHeight ?? HIGH_SUN)
  const waterHeight = readTideHeight(minute, stretches)
  let waterLine: number | null = null

  if (waterHeight != null) {
    waterLine = placeHeight(waterHeight, scale, size)
  }

  return (
    <View aria-hidden style={styles.scene}>
      <View style={[styles.scene, isMirrored && styles.mirrored]}>
        <Sky light={light} />
      </View>

      {sunHeight != null && sunHeight > SUN_IS_GONE && (
        <View style={styles.day}>
          <View
            style={[
              styles.sun,
              {
                start: placeMinute(minute),
                top: placeSun(sunHeight, size) - SUN_SIZE * 2,
                opacity: readSunOpacity(sunHeight, size, waterLine),
              },
            ]}
          >
            <Sun light={light} />
          </View>
        </View>
      )}

      <Staff size={size} />

      {waterLine != null && (
        <View style={styles.day}>
          <View
            style={[
              styles.buoy,
              {
                start: placeMinute(minute),
                top: waterLine - BUOY_FREEBOARD,
                transform: [
                  { rotate: `${readLean(minute, stretches, isMirrored)}deg` },
                ],
              },
            ]}
          >
            <Buoy isLit={light.starOpacity > 0.2} />
          </View>
        </View>
      )}

      {waterLine != null && (
        <View style={[styles.scene, isMirrored && styles.mirrored]}>
          <Water
            height={size.height}
            light={light}
            minute={minute}
            waterLine={waterLine}
          />
        </View>
      )}

      <StaffMarks
        scale={scale}
        size={size}
        waterLine={waterLine}
        writeMark={writeMark}
      />

      <View style={[styles.day, isMirrored && styles.mirrored]}>
        <View style={[styles.scene, Platform.OS != 'web' && NATIVE_DIRECTION]}>
          <TideCurve
            light={light}
            scale={scale}
            size={size}
            stretches={stretches}
            turns={turns}
            waterLine={waterLine}
          />
        </View>
      </View>
    </View>
  )
}

function Sky({ light }: { light: SkyLight }) {
  const skyId = usePaintId()

  return (
    <Svg height="100%" width="100%">
      <Defs>
        <LinearGradient id={skyId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={light.top} />
          <Stop offset="1" stopColor={light.low} />
        </LinearGradient>
      </Defs>
      <Rect fill={`url(#${skyId})`} height="100%" width="100%" />
      {STARS.map(function drawStar({ across, down, radius }) {
        return (
          <Circle
            cx={`${across}%`}
            cy={`${down}%`}
            fill={SKY_WHITE}
            key={across}
            opacity={light.starOpacity * 0.8}
            r={radius}
          />
        )
      })}
    </Svg>
  )
}

function Sun({ light }: { light: SkyLight }) {
  const glowId = usePaintId()
  const middle = (SUN_SIZE * 4) / 2

  return (
    <Svg height={middle * 2} width={middle * 2}>
      <Defs>
        <RadialGradient id={glowId}>
          <Stop offset="0" stopColor={light.glow} stopOpacity={0.9} />
          <Stop offset="0.3" stopColor={light.glow} stopOpacity={0.45} />
          <Stop offset="1" stopColor={light.glow} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle
        cx={middle}
        cy={middle}
        fill={`url(#${glowId})`}
        opacity={light.glowOpacity}
        r={middle}
      />
      <Circle cx={middle} cy={middle} fill={light.sun} r={SUN_SIZE / 2} />
    </Svg>
  )
}

// A board with numbers, as it stands in every harbor.
function Staff({ size }: { size: TideSceneSize }) {
  const boardTop = size.highLine - 14

  return (
    <View
      style={[
        styles.staff,
        styles.staffBoard,
        { top: boardTop, height: size.height - boardTop },
      ]}
    />
  )
}

// The numbers lie over the water, so they can also be read below the surface.
function StaffMarks({ size, scale, waterLine, writeMark }: StaffMarksProps) {
  return scale.marks.map(function drawMark(mark) {
    const markLine = placeHeight(mark, scale, size)
    const isUnderWater = waterLine != null && markLine > waterLine

    return (
      <View
        key={mark}
        style={[styles.staff, styles.staffMark, { top: markLine - 7 }]}
      >
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={[styles.staffNumber, isUnderWater && styles.wetNumber]}
        >
          {writeMark(mark)}
        </Text>
        <View style={[styles.staffLine, isUnderWater && styles.wetLine]} />
      </View>
    )
  })
}

function Buoy({ isLit }: BuoyProps) {
  const shadeId = usePaintId()

  return (
    <Svg height={BUOY_HEIGHT} viewBox="0 0 34 52" width={BUOY_WIDTH}>
      <Defs>
        <LinearGradient id={shadeId} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor={SKY_WHITE} stopOpacity={0.34} />
          <Stop offset="0.45" stopColor={SKY_WHITE} stopOpacity={0} />
          <Stop offset="1" stopColor={NIGHT_INK} stopOpacity={0.34} />
        </LinearGradient>
      </Defs>

      {isLit && <Circle cx={17} cy={6} fill={BUOY_LIGHT} opacity={0.3} r={6} />}
      <Circle cx={17} cy={6} fill={BUOY_LIGHT} r={3} />
      <Path d="M15.5 9h3v5h-3z" fill={NIGHT_INK} />
      <Path d="M12.5 13h9l3.500 21h-16z" fill={BUOY_RED} />
      <Path d="M11.500 20h11.200l1.150 7H10.300z" fill={SKY_WHITE} />
      <Path
        d="M3 34h28l-2.500 7a6 6 0 0 1-5.600 4H11.100a6 6 0 0 1-5.600-4z"
        fill={BUOY_RED}
      />
      <Path
        d="M12.5 13h9l3.500 21H31l-2.500 7a6 6 0 0 1-5.600 4H11.100a6 6 0 0 1-5.600-4L3 34h6z"
        fill={`url(#${shadeId})`}
      />
      <Path d="M15 45h4v7h-4z" fill={NIGHT_INK} />
    </Svg>
  )
}

function Water({ height, waterLine, minute, light }: WaterProps) {
  const seaId = usePaintId()
  // The waves pass by while the day is moved, and rest when it rests.
  const phase = (minute / 60) * Math.PI
  const surface = drawWaves(waterLine, phase)
  const farSurface = drawWaves(waterLine - 2.5, phase * 0.6 + 2)

  return (
    <Svg
      height={height}
      preserveAspectRatio="none"
      viewBox={`0 0 ${WATER_WIDTH} ${height}`}
      width="100%"
    >
      <Defs>
        <LinearGradient id={seaId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={SEA_TOP} stopOpacity={0.78} />
          <Stop offset="1" stopColor={SEA_DEEP} stopOpacity={0.94} />
        </LinearGradient>
      </Defs>

      <Path
        d={`${farSurface} V ${height} H 0 Z`}
        fill={SEA_TOP}
        opacity={0.35}
      />
      <Path d={`${surface} V ${height} H 0 Z`} fill={`url(#${seaId})`} />
      <Path
        d={`${surface} V ${height} H 0 Z`}
        fill={NIGHT_INK}
        opacity={light.seaShade * 1.1 - 0.1}
      />
      <Path
        d={surface}
        fill="none"
        opacity={0.6}
        stroke={light.low}
        strokeWidth={1.25}
        vectorEffect="non-scaling-stroke"
      />
    </Svg>
  )
}

// The whole day as a line. Water that is still to come shows as a shadow of
// itself over the surface, and what the sea covers now is white under it.
function TideCurve({
  size,
  stretches,
  turns,
  scale,
  waterLine,
  light,
}: TideCurveProps) {
  const clipId = usePaintId()
  const surface = waterLine ?? size.height

  const curves = stretches.map(function drawStretch(stretch) {
    return drawCurve(stretch, scale, size)
  })

  return (
    <>
      <Svg
        height={size.height}
        preserveAspectRatio="none"
        style={styles.layer}
        viewBox={`0 0 ${MINUTES_IN_DAY} ${size.height}`}
        width="100%"
      >
        <Defs>
          <ClipPath id={`above-${clipId}`}>
            <Rect height={surface} width={MINUTES_IN_DAY} />
          </ClipPath>
          <ClipPath id={`under-${clipId}`}>
            <Rect
              height={size.height - surface}
              width={MINUTES_IN_DAY}
              y={surface}
            />
          </ClipPath>
        </Defs>

        <G clipPath={`url(#above-${clipId})`}>
          {curves.map(function drawAbove({ line, area }) {
            return (
              <G key={line}>
                <Path d={area} fill={SEA_TOP} opacity={0.3} />
                <Path
                  d={line}
                  fill="none"
                  opacity={0.75}
                  stroke={light.ink}
                  strokeWidth={1.75}
                  vectorEffect="non-scaling-stroke"
                />
              </G>
            )
          })}
        </G>

        <G clipPath={`url(#under-${clipId})`}>
          {curves.map(function drawUnder({ line }) {
            return (
              <Path
                d={line}
                fill="none"
                key={line}
                opacity={0.7}
                stroke={SKY_WHITE}
                strokeWidth={1.75}
                vectorEffect="non-scaling-stroke"
              />
            )
          })}
        </G>
      </Svg>

      {turns.map(function drawTurn(turn) {
        const line = placeHeight(turn.height, scale, size)
        let color = light.ink

        if (line > surface) {
          color = SKY_WHITE
        }

        return (
          <View
            key={turn.minute}
            style={[
              styles.turn,
              {
                left: placeMinute(turn.minute),
                top: line - TURN_SIZE / 2,
                backgroundColor: color,
              },
            ]}
          />
        )
      })}
    </>
  )
}

// The curve is mirrored as one picture. A phone set to right to left would also
// turn every `left` into a `right` and move the dots off it. The browser leaves
// `left` alone and doesn't know the style.
const NATIVE_DIRECTION: ViewStyle = { direction: 'ltr' }
const HIGH_SUN = 0.6
const SUN_IS_GONE = -0.08
const LONGEST_DAY_SUN = 1.4
const HIGHEST_SUN_LINE = 52
const TURN_SIZE = 6

const STARS = [
  { across: 6, down: 14, radius: 0.8 },
  { across: 14, down: 32, radius: 0.6 },
  { across: 23, down: 10, radius: 1 },
  { across: 35, down: 24, radius: 0.7 },
  { across: 47, down: 12, radius: 0.6 },
  { across: 58, down: 30, radius: 0.9 },
  { across: 69, down: 9, radius: 0.7 },
  { across: 78, down: 26, radius: 0.6 },
  { across: 88, down: 15, radius: 0.9 },
]

// Two pictures on one page must not share the names of their paints, and a
// paint address breaks on the colons that useId puts in.
function usePaintId() {
  return `tide-${useId().replaceAll(':', '')}`
}

// Without sunrise and sunset nobody knows the light, so it stays day.
function readSunHeight(
  minute: number,
  sunrise: number | undefined,
  sunset: number | undefined,
): number | null {
  if (sunrise == null || sunset == null) {
    return null
  }

  return measureSunHeight(minute, { sunrise, sunset })
}

function placeMinute(minute: number) {
  return `${(minute / MINUTES_IN_DAY) * 100}%` as const
}

function placeHeight(
  height: number,
  { lowest, highest }: TideScale,
  { lowLine, highLine }: TideSceneSize,
): number {
  const share = (height - lowest) / (highest - lowest)

  return lowLine + (highLine - lowLine) * share
}

// The highest sun of the year still stands under the written time.
function placeSun(sunHeight: number, { height }: TideSceneSize): number {
  const horizon = height * 0.7
  const wayUp = horizon - HIGHEST_SUN_LINE

  return horizon - Math.min(1, sunHeight / LONGEST_DAY_SUN) * wayUp
}

// The sea is clear enough to see a sun behind it, so it fades as it goes under.
function readSunOpacity(
  sunHeight: number,
  size: TideSceneSize,
  waterLine: number | null,
): number {
  if (waterLine == null) {
    return 1
  }

  const partOverWater = waterLine - placeSun(sunHeight, size) + SUN_SIZE / 2

  return Math.max(0, Math.min(1, partOverWater / SUN_SIZE))
}

// The buoy leans with the current: one way while the water comes in, the other
// way while it goes out.
function readLean(
  minute: number,
  stretches: readonly TideStretch[],
  isMirrored: boolean,
): number {
  const now = readTideHeight(minute, stretches)
  const soon = readTideHeight(minute + 30, stretches)
  const movement = readTideMovement(minute, stretches)

  if (now == null || soon == null || movement == 'still') {
    return 0
  }

  const heights = stretches.flat().map(function readHeight({ height }) {
    return height
  })
  const range = Math.max(...heights) - Math.min(...heights)
  // Half an hour of the fastest water moves about an eighth of the range.
  const strength = ((soon - now) / range) * 8
  const lean = Math.max(-1, Math.min(1, strength)) * STEEPEST_LEAN

  if (isMirrored) {
    return -lean
  }

  return lean
}

function drawWaves(line: number, phase: number): string {
  const points: string[] = []

  for (let across = 0; across <= WATER_WIDTH; across += 10) {
    const turn = (across / WATER_WIDTH) * WAVE_COUNT * Math.PI * 2 + phase
    const down = line + Math.sin(turn) * WAVE_HEIGHT

    points.push(`${across} ${down.toFixed(2)}`)
  }

  return `M ${points.join(' L ')}`
}

function drawCurve(
  stretch: TideStretch,
  scale: TideScale,
  size: TideSceneSize,
) {
  const first = Math.max(0, stretch[0]?.minute ?? 0)
  const last = Math.min(MINUTES_IN_DAY, stretch.at(-1)?.minute ?? 0)
  const points: string[] = []

  function addPoint(minute: number) {
    const height = readTideHeight(minute, [stretch])

    if (height != null) {
      points.push(`${minute} ${placeHeight(height, scale, size).toFixed(2)}`)
    }
  }

  for (let minute = first; minute < last; minute += MINUTES_BETWEEN_POINTS) {
    addPoint(minute)
  }

  addPoint(last)

  if (points.length < 2) {
    return { line: '', area: '' }
  }

  const line = `M ${points.join(' L ')}`

  return { line, area: `${line} V ${size.height} H ${first} Z` }
}

const styles = StyleSheet.create({
  scene: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'none',
  },
  layer: {
    position: 'absolute',
    top: 0,
    start: 0,
  },
  day: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: DAY_MARGIN,
    end: DAY_MARGIN + STAFF_ROOM,
  },
  mirrored: {
    transform: [{ scaleX: -1 }],
  },
  sun: {
    position: 'absolute',
    marginStart: -SUN_SIZE * 2,
  },
  buoy: {
    position: 'absolute',
    width: BUOY_WIDTH,
    height: BUOY_HEIGHT,
    marginStart: -BUOY_WIDTH / 2,
    transformOrigin: '50% 75%',
  },
  turn: {
    position: 'absolute',
    width: TURN_SIZE,
    height: TURN_SIZE,
    marginLeft: -TURN_SIZE / 2,
    borderRadius: TURN_SIZE / 2,
  },
  staff: {
    position: 'absolute',
    end: 10,
    width: 30,
  },
  staffBoard: {
    borderTopStartRadius: 3,
    borderTopEndRadius: 3,
    backgroundColor: STAFF_WHITE,
  },
  staffMark: {
    height: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  staffNumber: {
    flex: 1,
    color: NIGHT_INK,
    fontSize: 10,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    lineHeight: 14,
    textAlign: 'center',
  },
  wetNumber: {
    color: SKY_WHITE,
  },
  staffLine: {
    width: 6,
    height: 2,
    backgroundColor: BUOY_RED,
  },
  wetLine: {
    backgroundColor: SKY_WHITE,
    opacity: 0.6,
  },
})

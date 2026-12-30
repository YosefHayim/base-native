import {
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { listZeros, mixAmounts, useGlide } from '../hooks/use-glide'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import {
  DRAWING_WIDTH,
  describeGaugeBox,
  findArea,
  fitValueSize,
  type GaugeArea,
  type GaugeBox,
  type GaugeLayout,
  type GaugeVariant,
  listDialNumbers,
  type PlacedArea,
  placeAreas,
  readDialPoint,
  readRingRoom,
  readValueShare,
} from './gauge-dial'
import {
  AREA_GROWTH,
  GaugeDrawing,
  RAIL_ROOM,
  readAreaColor,
  readAreaStep,
} from './gauge-drawing'

export type { GaugeArea, GaugeLayout, GaugeVariant } from './gauge-dial'

export type GaugeSize = 'sm' | 'md' | 'lg'

// Another value on the same dial, such as a goal or yesterday.
export interface GaugeMark {
  name: string
  value: number
}

interface GaugeProps {
  label: string
  value: number
  min?: number
  max?: number
  layout?: GaugeLayout
  variant?: GaugeVariant
  size?: GaugeSize
  areas?: readonly GaugeArea[]
  mark?: GaugeMark
  // Below the value. Without it the name of the area stands there.
  description?: string
  formatValue?: (value: number) => string
  // How the numbers around the dial are written. Keep it short.
  formatTick?: (value: number) => string
  numberEffect?: NumberEffect
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface DialNumberProps {
  number: number
  min: number
  max: number
  layout: GaugeLayout
  box: GaugeBox
  distance: number
  // Below the ends of the ring.
  capRoom: number
  formatTick: (value: number) => string
}

interface AreaNamesProps {
  areas: readonly PlacedArea[]
  activeArea: PlacedArea | null
  mark: GaugeMark | undefined
  formatValue: (value: number) => string
}

interface GaugeWords {
  label: string
  description: string | undefined
  valueWords: string
  areaName: string | undefined
  mark: GaugeMark | undefined
  formatValue: (value: number) => string
}

const SIZES = {
  sm: { width: 92, thickness: 20, hasNumbers: false },
  md: { width: 236, thickness: 15, hasNumbers: true },
  lg: { width: 312, thickness: 14, hasNumbers: true },
}

const NUMBER_ROOM = 20
const NUMBER_DISTANCE = 11
const NUMBER_BOX = { width: 56, height: 16 }
// Below a half dial, for the hub and the numbers at both ends.
const HALF_FOOT = 20
// The numbers at the ends of a dial reach lower than its ring.
const DIAL_FEET = { sm: 3, md: 17, lg: 14 }
// How high the top of the value stands in a filled half dial.
const VALUE_TOP = 0.66
// The value of a dial stands in its middle, with air on both sides.
const VALUE_SHARE = 0.86

export function Gauge({
  label,
  value,
  min = 0,
  max = 100,
  layout = 'half',
  variant = 'fill',
  size = 'md',
  areas = [],
  mark,
  description,
  formatValue = String,
  formatTick = String,
  numberEffect,
  style,
  entrance,
}: GaugeProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { width, thickness, hasNumbers } = SIZES[size]
  const range = { min, max }
  const placedAreas = placeAreas(areas, range)
  const activeArea = findArea(value, placedAreas)
  const dialNumbers = listDialNumbers(placedAreas, range)
  const hasRail = variant == 'fill' && placedAreas.length > 0
  let ringMargin = 2
  // A filled ring has round ends that reach below its center.
  let capRoom = 0

  if (hasNumbers) {
    ringMargin += NUMBER_ROOM
  }

  if (hasRail) {
    ringMargin += RAIL_ROOM
  }

  if (variant == 'needle' && hasNumbers && placedAreas.length > 0) {
    ringMargin += AREA_GROWTH
  }

  if (variant == 'fill') {
    capRoom = thickness / 2
  }

  const box = describeGaugeBox({
    layout,
    margin: ringMargin,
    thickness,
    foot: pickFoot({ layout, size, capRoom }),
  })
  const innerRadius = box.radius - thickness / 2
  const pointsPerUnit = width / DRAWING_WIDTH
  let valueRoom = readRingRoom(innerRadius, 0) * VALUE_SHARE

  if (layout == 'half') {
    valueRoom = readRingRoom(innerRadius, innerRadius * VALUE_TOP)
  }

  const valueWords = formatValue(value)
  const fullSize = pickValueSize(size, design)
  let valueSize = fullSize

  if (variant == 'fill') {
    valueSize = fitValueSize({
      words: valueWords,
      fontSize: valueSize,
      width: valueRoom * pointsPerUnit,
    })
  }

  const target = [
    readValueShare(value, range),
    ...placedAreas.map(function isActive(area) {
      return Number(area == activeArea)
    }),
  ]
  const [share = 0, ...strengths] = useGlide({
    start: listZeros(target),
    target,
    mix: mixAmounts,
  })
  const isBelow = variant == 'needle' && layout == 'half'
  let caption = description
  let markShare: number | null = null

  // Below the dial the names of the areas follow right away.
  if (description == null && isBelow == false) {
    caption = activeArea?.name
  }

  if (mark != null) {
    markShare = readValueShare(mark.value, range)
  }

  // A phone takes only whole numbers here, so it gets the words alone.
  let spokenRange = {}

  if (Platform.OS == 'web') {
    spokenRange = {
      'aria-valuemin': min,
      'aria-valuemax': max,
      'aria-valuenow': value,
    }
  }

  const spokenWords = writeSpokenWords({
    label,
    description,
    valueWords,
    areaName: activeArea?.name,
    mark,
    formatValue,
  })

  const reading = (
    <View
      style={[
        styles.reading,
        isBelow == false && styles.readingInside,
        isBelow == false && placeReading(box, layout, variant),
        isBelow && styles.readingBelow,
      ]}
    >
      <MovingNumber
        effect={numberEffect}
        numberOfLines={1}
        style={[
          styles.value,
          {
            fontSize: valueSize,
            letterSpacing: valueSize * -0.028,
            // A smaller long value keeps the line of a short one.
            lineHeight: fullSize + 4,
          },
        ]}
      >
        {valueWords}
      </MovingNumber>

      {size != 'sm' && caption != null && (
        <Text style={styles.caption}>{caption}</Text>
      )}
    </View>
  )

  return (
    <Entrance
      preset={entrance}
      style={[styles.outside, { maxWidth: width }, style]}
    >
      <View
        accessibilityLabel={label}
        {...spokenRange}
        aria-valuetext={spokenWords}
        accessible={true}
        role="meter"
        style={styles.frame}
      >
        {/* A dial runs with the clock in every language. */}
        <View
          dir="ltr"
          style={[
            styles.dial,
            Platform.OS != 'web' && FROM_THE_LEFT,
            { aspectRatio: DRAWING_WIDTH / box.height },
          ]}
        >
          <GaugeDrawing
            areas={placedAreas}
            box={box}
            layout={layout}
            markShare={markShare}
            share={share}
            strengths={strengths}
            thickness={thickness}
            variant={variant}
          />

          {hasNumbers &&
            dialNumbers.map(function showNumber(number) {
              return (
                <DialNumber
                  box={box}
                  capRoom={capRoom}
                  distance={DRAWING_WIDTH / 2 - NUMBER_DISTANCE}
                  formatTick={formatTick}
                  key={number}
                  layout={layout}
                  max={max}
                  min={min}
                  number={number}
                />
              )
            })}

          {isBelow == false && reading}
        </View>

        {isBelow && reading}

        {size != 'sm' && (
          <AreaNames
            activeArea={activeArea}
            areas={placedAreas}
            formatValue={formatValue}
            mark={mark}
          />
        )}
      </View>
    </Entrance>
  )
}

const FROM_THE_LEFT: ViewStyle = { direction: 'ltr' }

function pickValueSize(size: GaugeSize, design: Design): number {
  switch (size) {
    case 'sm':
      return design.labelSize + 2

    case 'md':
      return design.pageTitleSize

    case 'lg':
      return design.pageTitleSize + 12
  }
}

interface FootRequest {
  layout: GaugeLayout
  size: GaugeSize
  capRoom: number
}

function pickFoot({ layout, size, capRoom }: FootRequest): number {
  if (layout == 'dial') {
    return DIAL_FEET[size]
  }

  if (size == 'sm') {
    return SIZES.sm.thickness / 2
  }

  return HALF_FOOT + capRoom
}

// Inside a filled ring the value stands in the middle. Next to a needle it
// stands in the opening below the hub.
function placeReading(
  box: GaugeBox,
  layout: GaugeLayout,
  variant: GaugeVariant,
): ViewStyle {
  if (layout == 'half') {
    const belowCenter = box.height - box.center.y

    return { bottom: writePercent(belowCenter / box.height) }
  }

  if (variant == 'needle') {
    return { bottom: 0 }
  }

  return {
    top: 0,
    height: writePercent((box.center.y * 2) / box.height),
    justifyContent: 'center',
  }
}

function DialNumber({
  number,
  min,
  max,
  layout,
  box,
  distance,
  capRoom,
  formatTick,
}: DialNumberProps) {
  const styles = useStyles(createStyles)
  const isEnd = number == min || number == max
  const point = readDialPoint({
    center: box.center,
    radius: distance,
    layout,
    share: readValueShare(number, { min, max }),
  })
  let place = point

  // The numbers at the ends stand under the ring, not beside it.
  if (isEnd && layout == 'half') {
    const ringEnd = readDialPoint({
      center: box.center,
      radius: box.radius,
      layout,
      share: readValueShare(number, { min, max }),
    })

    place = { x: ringEnd.x, y: box.center.y + NUMBER_DISTANCE + capRoom }
  }

  return (
    <Text
      numberOfLines={1}
      style={[
        styles.number,
        {
          left: writePercent(place.x / DRAWING_WIDTH),
          top: writePercent(place.y / box.height),
        },
      ]}
    >
      {formatTick(number)}
    </Text>
  )
}

function writePercent(share: number): `${number}%` {
  return `${share * 100}%`
}

// The names in the order of the dial. The one with the value is written darker.
function AreaNames({ areas, activeArea, mark, formatValue }: AreaNamesProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  if (areas.length == 0 && mark == null) {
    return null
  }

  return (
    <View style={styles.names}>
      {areas.map(function showName(area, areaIndex) {
        const swatchColor = {
          backgroundColor: readAreaColor(area, design),
          opacity: readAreaStep(area, areaIndex),
        }

        return (
          <View key={area.name} style={styles.nameGroup}>
            <View style={[styles.swatch, swatchColor]} />
            <Text
              style={[styles.name, area == activeArea && styles.activeName]}
            >
              {area.name}
            </Text>
          </View>
        )
      })}

      {mark != null && (
        <View style={styles.nameGroup}>
          <View style={styles.markSwatch} />
          <Text style={styles.name}>
            {`${mark.name} ${formatValue(mark.value)}`}
          </Text>
        </View>
      )}
    </View>
  )
}

function writeSpokenWords({
  description,
  valueWords,
  areaName,
  mark,
  formatValue,
}: GaugeWords): string {
  const words = [valueWords]

  if (areaName != null) {
    words.push(areaName)
  }

  if (description != null) {
    words.push(description)
  }

  if (mark != null) {
    words.push(`${mark.name} ${formatValue(mark.value)}`)
  }

  return words.join(', ')
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    frame: {
      width: '100%',
      gap: design.actionGap,
    },
    dial: {
      width: '100%',
    },
    number: {
      position: 'absolute',
      width: NUMBER_BOX.width,
      height: NUMBER_BOX.height,
      marginLeft: -NUMBER_BOX.width / 2,
      marginTop: -NUMBER_BOX.height / 2,
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
      fontVariant: ['tabular-nums'],
      lineHeight: NUMBER_BOX.height,
      textAlign: 'center',
    },
    reading: {
      alignItems: 'center',
      gap: 1,
    },
    readingInside: {
      position: 'absolute',
      left: 0,
      right: 0,
    },
    readingBelow: {
      marginTop: -design.captionGap,
    },
    value: {
      color: design.foreground,
      fontWeight: '600',
      textAlign: 'center',
    },
    caption: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    names: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      columnGap: design.actionGap * 2,
      rowGap: design.captionGap,
    },
    nameGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    swatch: {
      width: 12,
      height: 5,
      borderRadius: 2.5,
    },
    markSwatch: {
      width: 2,
      height: 12,
      borderRadius: 1,
      backgroundColor: design.foreground,
    },
    name: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
    },
    activeName: {
      color: design.foreground,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)

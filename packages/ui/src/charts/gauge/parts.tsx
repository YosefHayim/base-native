import type { ReactNode } from 'react'
import {
  Platform,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { listZeros, mixAmounts, useGlide } from '../../hooks/use-glide'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import {
  MovingNumber,
  type NumberEffect,
} from '../../motion/moving-number/moving-number'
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
  placeAreas,
  readDialPoint,
  readRingRoom,
  readValueShare,
} from './dial'
import { AREA_GROWTH, GaugeDrawing, RAIL_ROOM } from './drawing'

export type GaugeSize = 'sm' | 'md' | 'lg'

// Another value on the same dial, such as a goal or yesterday.
export interface GaugeMark {
  name: string
  value: number
}

export interface GaugeProps {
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

// The sizes of the drawing, which the component's file chooses.
export interface GaugeMeasures {
  // How wide the gauge is at most, in points.
  width: number
  thickness: number
  hasNumbers: boolean
  // The size of the value before a long one is made smaller.
  valueSize: number
  numberRoom: number
  numberDistance: number
  // Below a half dial, for the hub and the numbers at both ends.
  halfFoot: number
  // How far the numbers at the ends of a whole dial reach below its ring.
  dialFoot: number
  // A small half dial has no numbers below it.
  isSmall: boolean
  // How high the top of the value stands in a filled half dial.
  valueTop: number
  // The share of the middle of a ring that the value may fill.
  valueShare: number
}

export function useGauge(settings: GaugeProps, measures: GaugeMeasures) {
  const {
    label,
    value,
    min = 0,
    max = 100,
    layout = 'half',
    variant = 'fill',
    areas = [],
    mark,
    description,
    formatValue = String,
    formatTick = String,
  } = settings
  const { width, thickness, hasNumbers } = measures
  const range = { min, max }
  const placedAreas = placeAreas(areas, range)
  const activeArea = findArea(value, placedAreas)
  const dialNumbers = listDialNumbers(placedAreas, range)
  const hasRail = variant == 'fill' && placedAreas.length > 0
  let ringMargin = 2
  // A filled ring has round ends that reach below its center.
  let capRoom = 0

  if (hasNumbers) {
    ringMargin += measures.numberRoom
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
    foot: pickFoot({ layout, measures, capRoom }),
  })
  const innerRadius = box.radius - thickness / 2
  const pointsPerUnit = width / DRAWING_WIDTH
  let valueRoom = readRingRoom(innerRadius, 0) * measures.valueShare

  if (layout == 'half') {
    valueRoom = readRingRoom(innerRadius, innerRadius * measures.valueTop)
  }

  const valueWords = formatValue(value)
  let valueSize = measures.valueSize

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

  const spokenWords = writeSpokenWords({
    description,
    valueWords,
    areaName: activeArea?.name,
    mark,
    formatValue,
  })

  function placeNumber(number: number) {
    const place = readNumberPlace({
      number,
      min,
      max,
      layout,
      box,
      distance: DRAWING_WIDTH / 2 - measures.numberDistance,
      drop: measures.numberDistance + capRoom,
    })
    const spot: TextStyle = {
      left: writePercent(place.x / DRAWING_WIDTH),
      top: writePercent(place.y / box.height),
    }

    return { words: formatTick(number), spot }
  }

  return {
    label,
    min,
    max,
    value,
    layout,
    variant,
    mark,
    formatValue,
    thickness,
    placedAreas,
    activeArea,
    box,
    dialNumbers,
    placeNumber,
    share,
    strengths,
    markShare,
    isBelow,
    caption,
    spokenWords,
    valueWords,
    valueSize,
  }
}

export type GaugeState = ReturnType<typeof useGauge>

// What a screen reader hears: one meter with its value in words.
export function GaugeMeter({
  gauge,
  style,
  children,
}: {
  gauge: GaugeState
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  // A phone takes only whole numbers here, so it gets the words alone.
  let spokenRange = {}

  if (Platform.OS == 'web') {
    spokenRange = {
      'aria-valuemin': gauge.min,
      'aria-valuemax': gauge.max,
      'aria-valuenow': gauge.value,
    }
  }

  return (
    <View
      accessibilityLabel={gauge.label}
      {...spokenRange}
      aria-valuetext={gauge.spokenWords}
      accessible={true}
      role="meter"
      style={style}
    >
      {children}
    </View>
  )
}

const FROM_THE_LEFT: ViewStyle = { direction: 'ltr' }

// The ring with everything that is written on it.
export function GaugeFace({
  gauge,
  style,
  children,
}: {
  gauge: GaugeState
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    // A dial runs with the clock in every language.
    <View
      dir="ltr"
      style={[
        style,
        Platform.OS != 'web' && FROM_THE_LEFT,
        { aspectRatio: DRAWING_WIDTH / gauge.box.height },
      ]}
    >
      <GaugeDrawing
        areas={gauge.placedAreas}
        box={gauge.box}
        layout={gauge.layout}
        markShare={gauge.markShare}
        share={gauge.share}
        strengths={gauge.strengths}
        thickness={gauge.thickness}
        variant={gauge.variant}
      />
      {children}
    </View>
  )
}

export function GaugeValue({
  gauge,
  effect,
  style,
}: {
  gauge: GaugeState
  effect: NumberEffect | undefined
  style: StyleProp<TextStyle>
}) {
  return (
    <MovingNumber effect={effect} numberOfLines={1} style={style}>
      {gauge.valueWords}
    </MovingNumber>
  )
}

// Inside a filled ring the value stands in the middle. Next to a needle it
// stands in the opening below the hub.
export function placeReading({ box, layout, variant }: GaugeState): ViewStyle {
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

function pickFoot({
  layout,
  measures,
  capRoom,
}: {
  layout: GaugeLayout
  measures: GaugeMeasures
  capRoom: number
}): number {
  if (layout == 'dial') {
    return measures.dialFoot
  }

  if (measures.isSmall) {
    return measures.thickness / 2
  }

  return measures.halfFoot + capRoom
}

interface NumberPlaceRequest {
  number: number
  min: number
  max: number
  layout: GaugeLayout
  box: GaugeBox
  distance: number
  // How far below the center the numbers at the ends stand.
  drop: number
}

function readNumberPlace({
  number,
  min,
  max,
  layout,
  box,
  distance,
  drop,
}: NumberPlaceRequest) {
  const isEnd = number == min || number == max
  const share = readValueShare(number, { min, max })

  // The numbers at the ends stand under the ring, not beside it.
  if (isEnd && layout == 'half') {
    const ringEnd = readDialPoint({
      center: box.center,
      radius: box.radius,
      layout,
      share,
    })

    return { x: ringEnd.x, y: box.center.y + drop }
  }

  return readDialPoint({
    center: box.center,
    radius: distance,
    layout,
    share,
  })
}

function writePercent(share: number): `${number}%` {
  return `${share * 100}%`
}

interface SpokenGauge {
  description: string | undefined
  valueWords: string
  areaName: string | undefined
  mark: GaugeMark | undefined
  formatValue: (value: number) => string
}

function writeSpokenWords({
  description,
  valueWords,
  areaName,
  mark,
  formatValue,
}: SpokenGauge): string {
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

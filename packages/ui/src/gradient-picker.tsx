import { type ReactElement, useId, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import { Button } from './button'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Text } from './text'

type GradientKind = 'linear' | 'radial'

interface GradientStop {
  color: string
  id: string
}

interface PlacedStop {
  color: string
  id: string
  offset: number
}

interface GradientPickerCopy {
  addStop: string
  colors: readonly string[]
  linear: string
  radial: string
  removeStop: string
  stopCountLabel: string
  stopsHeading: string
}

interface GradientPickerProps {
  copy: GradientPickerCopy
  defaultKind: GradientKind
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface GradientPaintProps {
  kind: GradientKind
  paintId: string
  stops: readonly PlacedStop[]
}

interface GradientPreviewProps {
  kind: GradientKind
  paintId: string
  stops: readonly PlacedStop[]
}

interface StopSwatchProps {
  color: string
}

interface StopLineProps {
  stop: PlacedStop
}

function showPaintStop(stop: PlacedStop) {
  return <Stop key={stop.id} offset={stop.offset} stopColor={stop.color} />
}

function createGradientPaint(paint: GradientPaintProps): ReactElement {
  const paintStops = paint.stops.map(showPaintStop)

  switch (paint.kind) {
    case 'linear': {
      const gradientStart = 0
      const gradientEnd = 1

      return (
        <LinearGradient
          id={paint.paintId}
          x1={gradientStart}
          x2={gradientEnd}
          y1={gradientStart}
          y2={gradientEnd}
        >
          {paintStops}
        </LinearGradient>
      )
    }

    case 'radial': {
      const radialCenter = '50%'

      return (
        <RadialGradient
          cx={radialCenter}
          cy={radialCenter}
          id={paint.paintId}
          r={radialCenter}
        >
          {paintStops}
        </RadialGradient>
      )
    }
  }
}

function GradientPreview({ kind, paintId, stops }: GradientPreviewProps) {
  const looks = useLooks(describeLooks)
  const paint = createGradientPaint({ kind, paintId, stops })
  const paintRef = `url(#${paintId})`

  return (
    <View style={looks.previewFrame}>
      <Svg height={FULL_STRETCH} width={FULL_STRETCH}>
        <Defs>{paint}</Defs>
        <Rect fill={paintRef} height={FULL_STRETCH} width={FULL_STRETCH} />
      </Svg>
    </View>
  )
}

function StopSwatch({ color }: StopSwatchProps) {
  const design = useDesign()
  const cornerRadius = 4
  const swatchStrokeWidth = 1

  return (
    <Svg height={SWATCH_SIDE} width={SWATCH_SIDE}>
      <Rect
        fill={color}
        height={SWATCH_SIDE}
        rx={cornerRadius}
        stroke={design.border}
        strokeWidth={swatchStrokeWidth}
        width={SWATCH_SIDE}
      />
    </Svg>
  )
}

function StopLine({ stop }: StopLineProps) {
  const looks = useLooks(describeLooks)
  const offsetLabel = readOffsetLabel(stop.offset)

  return (
    <View style={looks.stopLine}>
      <StopSwatch color={stop.color} />
      <Text style={looks.color}>{stop.color}</Text>
      <Text style={looks.offset}>{offsetLabel}</Text>
    </View>
  )
}

function showStopLine(stop: PlacedStop) {
  return <StopLine key={stop.id} stop={stop} />
}

export function GradientPicker({
  copy,
  defaultKind,
  style,
  entrance,
}: GradientPickerProps) {
  const looks = useLooks(describeLooks)

  function createStops() {
    return createOpeningStops(copy.colors)
  }

  const [stops, setStops] = useState<readonly GradientStop[]>(createStops)
  const [kind, setKind] = useState(defaultKind)

  function addStop() {
    function appendStop(currentStops: readonly GradientStop[]) {
      const nextColor = readNextColor(currentStops, copy.colors)
      const nextStop = createStop(nextColor)

      return currentStops.concat([nextStop])
    }

    setStops(appendStop)
  }

  function removeStop() {
    setStops(dropLastStop)
  }

  function switchKind() {
    setKind(flipKind)
  }

  const placed = placeStops(stops)
  const stopCountText = String(stops.length)
  const kindLabel = readKindLabel(kind, copy.linear, copy.radial)
  const reactId = useId()
  const paintId = readPaintId(reactId)

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <View style={looks.panel}>
        <GradientPreview kind={kind} paintId={paintId} stops={placed} />

        <View style={looks.toolbar}>
          <Button
            label={kindLabel}
            onPress={switchKind}
            size="sm"
            variant="outline"
          />
        </View>

        <View style={looks.headingLine}>
          <Text style={looks.heading}>{copy.stopsHeading}</Text>
          <Text accessibilityLabel={copy.stopCountLabel} style={looks.count}>
            {stopCountText}
          </Text>
        </View>

        <View style={looks.stopList}>{placed.map(showStopLine)}</View>

        <View style={looks.actions}>
          <Button
            label={copy.addStop}
            onPress={addStop}
            size="sm"
            variant="outline"
          />

          <Button
            label={copy.removeStop}
            onPress={removeStop}
            size="sm"
            variant="outline"
          />
        </View>
      </View>
    </Entrance>
  )
}

const previewWidth = 280
const previewHeight = 140
const previewBorderWidth = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      maxWidth: previewWidth,
    },
    panel: {
      width: '100%',
      gap: design.dialogGap,
    },
    previewFrame: {
      width: '100%',
      height: previewHeight,
      borderRadius: design.radiusLarge,
      overflow: 'hidden',
      borderWidth: previewBorderWidth,
      borderColor: design.border,
    },
    toolbar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    headingLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    count: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    heading: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    stopList: {
      gap: design.actionGap,
    },
    stopLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    color: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    offset: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    actions: {
      flexDirection: 'row',
      gap: design.actionGap,
    },
  })

  return looks
}

function createStopId(): string {
  nextStopNumber += 1

  return `stop-${nextStopNumber}`
}

function createStop(color: string): GradientStop {
  const id = createStopId()

  return {
    color,
    id,
  }
}

function createOpeningStops(colors: readonly string[]): GradientStop[] {
  const firstColorIndex = 0
  const openingStopCount = 2
  const openingColors = colors.slice(firstColorIndex, openingStopCount)

  return openingColors.map(createStop)
}

function readNextColor(
  stops: readonly GradientStop[],
  colors: readonly string[],
): string {
  const paletteCount = colors.length

  const isPaletteEmpty = paletteCount == 0

  if (isPaletteEmpty) {
    throw new Error('gradient colors are missing')
  }

  const wrappedIndex = stops.length % paletteCount
  const nextColor = colors[wrappedIndex]

  const isColorMissing = nextColor == null

  if (isColorMissing) {
    throw new Error('gradient color is missing')
  }

  return nextColor
}

function readOffset(index: number, lastIndex: number): number {
  const singleStopOffset = 0

  const isSingleStop = lastIndex <= singleStopOffset

  if (isSingleStop) {
    return singleStopOffset
  }

  return index / lastIndex
}

function placeStops(stops: readonly GradientStop[]): PlacedStop[] {
  function placeOne(stop: GradientStop, index: number): PlacedStop {
    const lastIndexOffset = 1
    const lastIndex = stops.length - lastIndexOffset
    const offset = readOffset(index, lastIndex)

    return {
      color: stop.color,
      id: stop.id,
      offset,
    }
  }

  return stops.map(placeOne)
}

function dropLastStop(
  currentStops: readonly GradientStop[],
): readonly GradientStop[] {
  const isDropBlocked = canDropStop(currentStops.length) == false

  if (isDropBlocked) {
    return currentStops
  }

  const droppedStopCount = 1
  const keptCount = currentStops.length - droppedStopCount
  const firstKeptIndex = 0

  return currentStops.slice(firstKeptIndex, keptCount)
}

function flipKind(currentKind: GradientKind): GradientKind {
  const isLinear = currentKind == 'linear'

  if (isLinear) {
    return 'radial'
  }

  return 'linear'
}

function readKindLabel(
  kind: GradientKind,
  linear: string,
  radial: string,
): string {
  switch (kind) {
    case 'linear':
      return linear

    case 'radial':
      return radial
  }
}

function readOffsetLabel(offset: number): string {
  const percentScale = 100
  const scaled = offset * percentScale
  const percent = Math.round(scaled)

  return `${percent}%`
}

function readPaintId(reactId: string): string {
  // useId includes colons, which break a paint url.
  const compactId = reactId.replaceAll(':', '')

  return `gradient-${compactId}`
}

const FULL_STRETCH = '100%'
const SWATCH_SIDE = 20

let nextStopNumber = 0

export function canDropStop(stopCount: number): boolean {
  const minimumStopCount = 2

  const isAtMinimum = stopCount <= minimumStopCount

  if (isAtMinimum) {
    return false
  }

  return true
}

prepareLooks(describeLooks)

import { useId } from 'react'
import { StyleSheet } from 'react-native'
import Svg, {
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg'

import { type DeviceMetal, readMetalColor } from './device-colors'
import { type OutlineShape, writeOutline } from './outline'
import { placeRimLines } from './rim-lines'
import { usePixelDensity } from './use-pixel-density'

export type DeviceSide = 'left' | 'right' | 'top'

export interface DeviceKey {
  name: string
  side: DeviceSide
  // From the upper or the left end of its side.
  start: number
  length: number
}

export interface DeviceAntenna {
  side: DeviceSide | 'bottom'
  start: number
}

export interface DeviceDrawing {
  // Everything here is measured as on a device of its usual size.
  shape: OutlineShape
  // From the outer line to the screen.
  border: number
  metal: DeviceMetal
  keys: readonly DeviceKey[]
  antennas: readonly DeviceAntenna[]
  // The rim of a large device that is drawn small would get too thin.
  rimTimes: number
}

interface DeviceFrameProps {
  drawing: DeviceDrawing
  scale: number
}

interface PixelShape {
  // Pixels of the screen in one unit of the drawing.
  pixels: number
  shape: OutlineShape
  // Around the device, for the keys that stand out.
  margin: number
}

const FRAME_BLACK = '#050506'
const KEY_DEPTH = 2.4
const MARGIN = 6
// In pixels of the screen.
const NARROWEST_PART_WITH_MIX = 3

// The metal and the glass around a screen. It lies over the screen, so its edge
// is drawn once and stays sharp, and it lets every touch through.
export function DeviceFrame({ drawing, scale }: DeviceFrameProps) {
  const paintId = useId()
  const density = usePixelDensity()
  const { border, metal, rimTimes } = drawing

  const pixelShape = measureInPixels(drawing.shape, scale * density)
  const { pixels, shape, margin } = pixelShape
  const width = shape.width + margin * 2
  const height = shape.height + margin * 2

  const { line, edge, face, turn, step, glass } = metal
  const parts = [line, edge, face, turn, step, glass]
  const partWidths = parts.map(function readWidth(part) {
    return part.width
  })
  const partStarts = placeRimLines(partWidths, pixels * rimTimes)
  const borderStart = partStarts.at(-1) ?? 0
  // One pixel over the screen, which can end between two pixels.
  const screenOutline = writeOutline(shape, Math.ceil(border * pixels) + 1)

  // The light fades along the corners. The straight sides get their own color.
  const cornerEnd = (shape.radius * 1.15) / shape.height
  const cornerStart = cornerEnd * 0.16

  return (
    <Svg
      aria-hidden
      height={height / density}
      pointerEvents="none"
      style={[
        styles.frame,
        { top: -margin / density, left: -margin / density },
      ]}
      viewBox={`${-margin} ${-margin} ${width} ${height}`}
      width={width / density}
    >
      <Defs>
        {parts.map(function showPaint(part, order) {
          return (
            <LinearGradient
              key={part.top}
              gradientUnits="userSpaceOnUse"
              id={`${paintId}-${order}`}
              x1={shape.width * 0.36}
              x2={shape.width * 0.64}
              y1="0"
              y2={shape.height}
            >
              <Stop offset="0" stopColor={part.top} />
              <Stop offset={cornerStart} stopColor={part.top} />
              <Stop offset={cornerEnd} stopColor={part.side} />
              <Stop offset={1 - cornerEnd} stopColor={part.side} />
              <Stop offset={1 - cornerStart} stopColor={part.bottom} />
              <Stop offset="1" stopColor={part.bottom} />
            </LinearGradient>
          )
        })}
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={`${paintId}-reflection`}
          x1="0"
          x2={shape.width * 0.7}
          y1="0"
          y2={shape.width * 0.5}
        >
          <Stop offset="0" stopColor={readMetalColor('reflection')} />
          <Stop
            offset="1"
            stopColor={readMetalColor('reflection')}
            stopOpacity={0}
          />
        </LinearGradient>
      </Defs>

      {parts.map(function showPart(part, order) {
        const start = partStarts[order] ?? 0
        const end = partStarts[order + 1] ?? borderStart

        // Each part reaches under the next one, so nothing shines through.
        return (
          <Path
            key={part.top}
            d={writeOutline(shape, start) + writeOutline(shape, end + 1)}
            fill={`url(#${paintId}-${order})`}
            fillRule="evenodd"
          />
        )
      })}

      {/* Between two parts there is a mix of both, where there is room for it,
          so the rim looks round and not like steps. */}
      {parts.map(function showMix(part, order) {
        const start = partStarts[order] ?? 0
        const startBefore = partStarts[order - 1] ?? start

        if (start - startBefore < NARROWEST_PART_WITH_MIX) {
          return null
        }

        return (
          <Path
            key={part.top}
            d={writeOutline(shape, start - 1) + writeOutline(shape, start)}
            fill={`url(#${paintId}-${order})`}
            fillRule="evenodd"
            opacity={0.5}
          />
        )
      })}

      <Path
        d={writeOutline(shape, borderStart) + screenOutline}
        fill={FRAME_BLACK}
        fillRule="evenodd"
      />

      {drawing.antennas.map(function showAntenna(antenna) {
        return (
          <Antenna
            key={`${antenna.side} ${antenna.start}`}
            antenna={antenna}
            color={metal.antenna}
            from={partStarts[1] ?? 0}
            pixelShape={pixelShape}
            to={partStarts[4] ?? 0}
          />
        )
      })}

      <Path d={screenOutline} fill={`url(#${paintId}-reflection)`} />
    </Svg>
  )
}

// The keys stand behind the rim and stick out of it a little.
export function DeviceKeys({ drawing, scale }: DeviceFrameProps) {
  const paintId = useId()
  const density = usePixelDensity()
  const { metal, rimTimes } = drawing
  const { line, edge, face, turn } = metal

  const { pixels, shape, margin } = measureInPixels(
    drawing.shape,
    scale * density,
  )
  const depth = Math.max(3, Math.round(KEY_DEPTH * rimTimes * pixels))
  const hidden = depth * 2
  const width = shape.width + margin * 2
  const height = shape.height + margin * 2

  return (
    <Svg
      aria-hidden
      height={height / density}
      pointerEvents="none"
      style={[
        styles.frame,
        { top: -margin / density, left: -margin / density },
      ]}
      viewBox={`${-margin} ${-margin} ${width} ${height}`}
      width={width / density}
    >
      <Defs>
        <LinearGradient id={`${paintId}-key`} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={edge.top} />
          <Stop offset="0.07" stopColor={face.top} />
          <Stop offset="0.16" stopColor={face.side} />
          <Stop offset="0.86" stopColor={face.side} />
          <Stop offset="1" stopColor={turn.side} />
        </LinearGradient>
      </Defs>

      {drawing.keys.map(function showKey(key) {
        const start = Math.round(key.start * pixels)
        const length = Math.round(key.length * pixels)

        // Drawn as if on the left side, then turned to its own one.
        return (
          <G key={key.name} transform={turnToSide(key.side, shape.width)}>
            <Rect
              fill={line.bottom}
              height={length}
              rx={depth * 0.6}
              width={hidden}
              x={-depth}
              y={start}
            />
            <Rect
              fill={`url(#${paintId}-key)`}
              height={length - 2}
              rx={depth * 0.5}
              width={hidden}
              x={1 - depth}
              y={start + 1}
            />
            <Rect
              fill={edge.side}
              height={length - depth * 1.6}
              width={Math.max(1, Math.round(depth * 0.25))}
              x={1 - depth}
              y={start + depth * 0.8}
            />
          </G>
        )
      })}
    </Svg>
  )
}

// One outline of the metal by itself, for the side of a phone that is turned.
export function DeviceSideLayer({ drawing }: { drawing: DeviceDrawing }) {
  const paintId = useId()
  const { shape, metal } = drawing
  const { edge, face, turn, step } = metal

  return (
    <Svg
      aria-hidden
      height={shape.height}
      viewBox={`0 0 ${shape.width} ${shape.height}`}
      width={shape.width}
    >
      <Defs>
        <LinearGradient id={paintId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={edge.top} />
          <Stop offset="0.05" stopColor={face.top} />
          <Stop offset="0.12" stopColor={face.side} />
          <Stop offset="0.5" stopColor={turn.side} />
          <Stop offset="0.9" stopColor={face.bottom} />
          <Stop offset="1" stopColor={step.bottom} />
        </LinearGradient>
      </Defs>
      <Path d={writeOutline(shape, 0)} fill={`url(#${paintId})`} />
    </Svg>
  )
}

interface AntennaProps {
  antenna: DeviceAntenna
  color: string
  pixelShape: PixelShape
  from: number
  to: number
}

// A thin line of plastic across the metal.
function Antenna({ antenna, color, pixelShape, from, to }: AntennaProps) {
  const { pixels, shape } = pixelShape
  const start = Math.round(antenna.start * pixels)
  const thickness = Math.max(1, Math.round(1.5 * pixels))
  const across = to - from

  const upright = { width: across, height: thickness, y: start }
  const lying = { width: thickness, height: across, x: start }

  switch (antenna.side) {
    case 'left':
      return <Rect {...upright} fill={color} x={from} />

    case 'right':
      return <Rect {...upright} fill={color} x={shape.width - to} />

    case 'top':
      return <Rect {...lying} fill={color} y={from} />

    case 'bottom':
      return <Rect {...lying} fill={color} y={shape.height - to} />
  }
}

function measureInPixels(shape: OutlineShape, pixels: number): PixelShape {
  return {
    pixels,
    shape: {
      width: Math.round(shape.width * pixels),
      height: Math.round(shape.height * pixels),
      radius: shape.radius * pixels,
    },
    margin: Math.ceil(MARGIN * pixels),
  }
}

function turnToSide(side: DeviceSide, deviceWidth: number) {
  switch (side) {
    case 'left':
      return 'translate(0 0)'

    case 'right':
      return `translate(${deviceWidth} 0) scale(-1 1)`

    case 'top':
      return 'matrix(0 1 1 0 0 0)'
  }
}

const styles = StyleSheet.create({
  frame: {
    position: 'absolute',
  },
})

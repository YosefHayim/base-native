import { type ReactNode, useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg'

import { keepLeftOnTheLeft } from '../../device/left-stays-left'
import { type Point, readFold } from './rules'

interface StickerFigureProps {
  children: ReactNode
  outline: string
  size: number
  // Which way the lifted part falls, and how much of the side it takes.
  direction: Point
  lifted: number
  // 0 lies on the paper, 1 is held above it.
  height: number
}

interface StickerFrontProps {
  children: ReactNode
  path: string
  size: number
  height: number
}

interface StickerBackProps {
  path: string
  size: number
  direction: Point
  fold: Point
}

interface SoftShadowProps {
  path: string
  ink: string
  shiftX: number
  shiftY: number
  strength: number
}

interface StickerOutlineProps {
  outline: string
  size: number
  fill: string
  stroke: string
}

// A sheet of paper and vinyl keeps its own color in light and in dark.
const PAPER = '#ffffff'
const PAPER_EDGE = 'rgba(24, 20, 14, 0.16)'
const BACK_LIGHT = '#fffefb'
const BACK_PLAIN = '#ebe7df'
const BACK_SHADE = '#aaa499'
const SHADOW = '#14110c'

const SQUARE_PATH =
  'M24 2H76A22 22 0 0 1 98 24V76A22 22 0 0 1 76 98H24A22 22 0 0 1 2 76V24A22 22 0 0 1 24 2Z'
const CIRCLE_PATH = 'M50 2A48 48 0 0 1 50 98A48 48 0 0 1 50 2Z'

// The drawing is 100 wide. The room around it holds the shadow.
const ROOM = 40
const DRAWING_BOX = `${-ROOM} ${-ROOM} ${100 + ROOM * 2} ${100 + ROOM * 2}`
const DRAWING_SHARE = (100 + ROOM * 2) / 100
// How far each layer of the shadow stands out, and half of what it stands out of.
const SHADOW_OVERHANGS = [-4, -2, 0, 1.5, 3, 4.5, 6, 7.5, 9, 11, 13, 15.5]
const OUTLINE_HALF = 48
const LAYER_STRENGTH = 0.03
const LYING_SHADOW = 0.35
const CARRIED_SHADOW = 0.55
const BEND_WIDTH = 34
const SHADOW_START = 26

export function StickerFigure({
  children,
  outline,
  size,
  direction,
  lifted,
  height,
}: StickerFigureProps) {
  const path = readOutlinePath(outline)

  const front = (
    <StickerFront height={height} path={path} size={size}>
      {children}
    </StickerFront>
  )

  // Lies under the fold's window, which would cut it off in a straight line.
  const shadowInTheAir = height > 0 && (
    <Drawing size={size}>
      <SoftShadow
        ink={SHADOW}
        path={path}
        shiftX={0}
        shiftY={height * 11}
        strength={height * CARRIED_SHADOW}
      />
    </Drawing>
  )

  if (lifted <= 0.002) {
    return (
      <View style={[{ width: size, height: size }, keepLeftOnTheLeft()]}>
        {shadowInTheAir}
        {front}
      </View>
    )
  }

  const cornerRadius = readCornerRadius(outline)
  const fold = readFold({ direction, lifted, cornerRadius })
  const foldX = fold.x * size
  const foldY = fold.y * size
  const reach = size * 2

  // Everything on the far side of the fold shows through this window. Its near
  // edge lies on the fold, so the same edge cuts the front and bends the back.
  const windowPlace = {
    left: foldX,
    top: foldY - reach,
    width: reach,
    height: reach * 2,
    transform: [{ rotate: `${fold.degrees}deg` }],
  }

  const sticker = { top: reach, width: size, height: size }

  const standing = [
    { rotate: `${-fold.degrees}deg` },
    { translateX: -foldX },
    { translateY: -foldY },
  ]

  return (
    <View style={[{ width: size, height: size }, keepLeftOnTheLeft()]}>
      {shadowInTheAir}

      <View style={[styles.window, windowPlace]}>
        <View style={[styles.layer, sticker, { transform: standing }]}>
          {front}
        </View>

        <View
          style={[
            styles.layer,
            sticker,
            { transform: [{ scaleX: -1 }, ...standing] },
          ]}
        >
          <StickerBack
            direction={direction}
            fold={fold}
            path={path}
            size={size}
          />
        </View>
      </View>
    </View>
  )
}

export function StickerOutline({
  outline,
  size,
  fill,
  stroke,
}: StickerOutlineProps) {
  return (
    <Svg height={size} viewBox="0 0 100 100" width={size}>
      <Path
        d={readOutlinePath(outline)}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.4}
      />
    </Svg>
  )
}

function StickerFront({ children, path, size, height }: StickerFrontProps) {
  const glossId = `sticker-gloss-${readPlainId(useId())}`

  return (
    <View style={{ width: size, height: size }}>
      <Drawing size={size}>
        <SoftShadow
          ink={SHADOW}
          path={path}
          shiftX={0}
          shiftY={1}
          strength={LYING_SHADOW * (1 - height)}
        />
        <Path d={path} fill={PAPER} stroke={PAPER_EDGE} strokeWidth={0.8} />
      </Drawing>

      <View style={styles.art}>{children}</View>

      <Drawing size={size}>
        <Defs>
          <LinearGradient
            gradientUnits="userSpaceOnUse"
            id={glossId}
            x1={8}
            x2={92}
            y1={0}
            y2={100}
          >
            <Stop offset={0.16} stopColor={PAPER} stopOpacity={0} />
            <Stop offset={0.3} stopColor={PAPER} stopOpacity={0.34} />
            <Stop offset={0.42} stopColor={PAPER} stopOpacity={0.12} />
            <Stop offset={0.425} stopColor={PAPER} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={path} fill={`url(#${glossId})`} />
      </Drawing>
    </View>
  )
}

function StickerBack({ path, size, direction, fold }: StickerBackProps) {
  const plainId = readPlainId(useId())
  const bendId = `sticker-bend-${plainId}`
  const shadowId = `sticker-shadow-${plainId}`
  const foldX = fold.x * 100
  const foldY = fold.y * 100

  return (
    <Drawing size={size}>
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={bendId}
          x1={foldX}
          x2={foldX - direction.x * BEND_WIDTH}
          y1={foldY}
          y2={foldY - direction.y * BEND_WIDTH}
        >
          <Stop offset={0} stopColor={BACK_SHADE} />
          <Stop offset={0.14} stopColor={BACK_PLAIN} />
          <Stop offset={0.36} stopColor={BACK_LIGHT} />
          <Stop offset={1} stopColor={BACK_PLAIN} />
        </LinearGradient>

        {/* At the fold the paper still touches the sheet and casts no shadow. */}
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={shadowId}
          x1={foldX}
          x2={foldX - direction.x * SHADOW_START}
          y1={foldY}
          y2={foldY - direction.y * SHADOW_START}
        >
          <Stop offset={0} stopColor={SHADOW} stopOpacity={0} />
          <Stop offset={1} stopColor={SHADOW} stopOpacity={1} />
        </LinearGradient>
      </Defs>

      <SoftShadow
        ink={`url(#${shadowId})`}
        path={path}
        shiftX={-direction.x * 5}
        shiftY={-direction.y * 5}
        strength={1}
      />
      <Path
        d={path}
        fill={`url(#${bendId})`}
        stroke={PAPER_EDGE}
        strokeWidth={0.8}
      />
    </Drawing>
  )
}

function Drawing({ children, size }: { children: ReactNode; size: number }) {
  const side = size * DRAWING_SHARE
  const start = (-ROOM / 100) * size

  return (
    <View
      pointerEvents="none"
      style={[styles.layer, { left: start, top: start }]}
    >
      <Svg height={side} viewBox={DRAWING_BOX} width={side}>
        {children}
      </Svg>
    </View>
  )
}

// Larger and larger layers over each other fade out softly, on every platform.
function SoftShadow({ path, ink, shiftX, shiftY, strength }: SoftShadowProps) {
  return (
    <G x={shiftX} y={shiftY}>
      {SHADOW_OVERHANGS.map(function drawLayer(overhang) {
        const reach = overhang * (0.3 + strength * 0.7)
        const scale = 1 + reach / OUTLINE_HALF

        return (
          <Path
            d={path}
            fill={ink}
            fillOpacity={LAYER_STRENGTH * strength}
            key={overhang}
            transform={`translate(50 50) scale(${scale}) translate(-50 -50)`}
          />
        )
      })}
    </G>
  )
}

function readOutlinePath(outline: string): string {
  switch (outline) {
    case 'square':
      return SQUARE_PATH

    case 'circle':
      return CIRCLE_PATH

    default:
      return outline
  }
}

// How round the outline is. The fold starts where the paper does, not at the
// corner of an unseen box. A cut shape lies between the two.
function readCornerRadius(outline: string): number {
  switch (outline) {
    case 'square':
      return 0.22

    case 'circle':
      return 0.5

    default:
      return 0.4
  }
}

function readPlainId(reactId: string): string {
  return reactId.split(':').join('')
}

const styles = StyleSheet.create({
  window: {
    position: 'absolute',
    overflow: 'hidden',
    transformOrigin: '0% 50%',
  },
  layer: {
    position: 'absolute',
    left: 0,
    transformOrigin: '0% 0%',
  },
  art: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

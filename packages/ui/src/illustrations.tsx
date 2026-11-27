import type { ReactElement, ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type IllustrationSubject = 'box' | 'cloud' | 'credit-card' | 'documents'

export type IllustrationSize = 'sm' | 'md' | 'lg'

export type IllustrationState = 'empty' | 'error'

export interface IllustrationDesign {
  canvas: number
  plate: number
  mark: number
  halo: number
  rings: number
  layers: number
  sparkles: number
  ground: boolean
}

interface IllustrationProps {
  subject: IllustrationSubject
  size?: IllustrationSize
  state?: IllustrationState
  children?: ReactNode
  label?: string | null
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface IllustrationIconProps {
  subject: IllustrationSubject
  size?: IllustrationSize
  state?: IllustrationState
}

interface BackdropProps {
  design: IllustrationDesign
  state: IllustrationState
}

interface ArtProps {
  design: IllustrationDesign
  size: IllustrationSize
  state: IllustrationState
  children: ReactNode
}

interface SparkleSpot {
  x: number
  y: number
}

function showRing(design: IllustrationDesign, accent: string, index: number) {
  const ringSpacing = 8
  const radius = design.halo + index * ringSpacing
  const stroke = index == 0 ? accent : theme.border

  return (
    <Circle
      key={index}
      cx={design.canvas / 2}
      cy={design.canvas / 2}
      fill="none"
      r={radius}
      stroke={stroke}
      strokeWidth={1}
    />
  )
}

function showLayer(design: IllustrationDesign, index: number) {
  const layerStep = 8
  const side = design.plate - (index + 1) * layerStep
  const shift = (index + 1) * 9
  const middle = design.canvas / 2

  return (
    <Rect
      key={index}
      fill={theme.card}
      height={side}
      rx={theme.radiusLarge}
      stroke={theme.border}
      strokeWidth={1}
      width={side}
      x={middle - side / 2 + shift}
      y={middle - side / 2 - shift}
    />
  )
}

function showSparkle(
  design: IllustrationDesign,
  accent: string,
  spot: SparkleSpot,
  index: number,
) {
  const x = Math.round(spot.x * design.canvas)
  const y = Math.round(spot.y * design.canvas)
  const arm = 4

  return (
    <Path
      key={index}
      d={`M ${x - arm} ${y} H ${x + arm} M ${x} ${y - arm} V ${y + arm}`}
      fill="none"
      stroke={accent}
      strokeLinecap="round"
      strokeWidth={1.5}
    />
  )
}

function IllustrationBackdrop({ design, state }: BackdropProps) {
  const accent = state == 'error' ? theme.destructive : theme.primary
  const middle = design.canvas / 2
  const rings = RING_INDICES.slice(0, design.rings)
  const layers = LAYER_INDICES.slice(0, design.layers)
  const sparkles = SPARKLE_SPOTS.slice(0, design.sparkles)
  const groundY = middle + design.plate / 2 + 20
  const groundCurve = middle + design.plate / 2 + 34

  return (
    <Svg
      height={design.canvas}
      viewBox={`0 0 ${design.canvas} ${design.canvas}`}
      width={design.canvas}
    >
      <Circle cx={middle} cy={middle} fill={theme.secondary} r={design.halo} />

      {rings.map(function drawRing(index) {
        return showRing(design, accent, index)
      })}

      {layers.map(function drawLayer(index) {
        return showLayer(design, index)
      })}

      {design.ground && (
        <Path
          d={`M ${middle - design.halo} ${groundY} Q ${middle} ${groundCurve} ${middle + design.halo} ${groundY}`}
          fill="none"
          stroke={theme.border}
          strokeWidth={2}
        />
      )}

      {sparkles.map(function drawSparkle(spot, index) {
        return showSparkle(design, accent, spot, index)
      })}
    </Svg>
  )
}

function drawSubjectArt(
  subject: IllustrationSubject,
  accent: string,
): ReactElement {
  switch (subject) {
    case 'box':
      return (
        <G>
          <Path
            d="M10 20 24 26 38 20 38 34 24 40 10 34Z"
            fill={theme.secondary}
            stroke={accent}
            strokeLinejoin="round"
            strokeWidth={2}
          />
          <Path
            d="M10 20 24 14 38 20 24 26Z"
            fill={theme.background}
            stroke={accent}
            strokeLinejoin="round"
            strokeWidth={2}
          />
          <Path d="M24 26V40" stroke={accent} strokeWidth={1.5} />
        </G>
      )

    case 'cloud':
      return (
        <G>
          <Path
            d="M13 33a8 8 0 0 1 1-15.8 11 11 0 0 1 20.7 2.4A7.7 7.7 0 0 1 34 33Z"
            fill={theme.secondary}
            stroke={accent}
            strokeLinejoin="round"
            strokeWidth={2}
          />
          <Path
            d="M18 37v3M26 37v4M34 37v3"
            stroke={accent}
            strokeLinecap="round"
            strokeWidth={1.5}
          />
        </G>
      )

    case 'credit-card':
      return (
        <G>
          <Rect
            fill={theme.secondary}
            height={24}
            rx={4}
            stroke={accent}
            strokeWidth={2}
            width={34}
            x={7}
            y={13}
          />
          <Path d="M7 20H41" stroke={accent} strokeWidth={1.5} />
          <Rect
            fill={theme.background}
            height={6}
            rx={1.5}
            stroke={accent}
            strokeWidth={1}
            width={8}
            x={12}
            y={25}
          />
          <Path
            d="M24 28H35"
            stroke={accent}
            strokeLinecap="round"
            strokeWidth={1.5}
          />
        </G>
      )

    case 'documents':
      return (
        <G>
          <Rect
            fill={theme.background}
            height={28}
            rx={3}
            stroke={theme.border}
            strokeWidth={2}
            width={24}
            x={15}
            y={9}
          />
          <Rect
            fill={theme.secondary}
            height={25}
            rx={3}
            stroke={accent}
            strokeWidth={2}
            width={24}
            x={9}
            y={15}
          />
          <Path
            d="M14 23H28M14 29H25"
            stroke={accent}
            strokeLinecap="round"
            strokeWidth={1.5}
          />
        </G>
      )
  }
}

export function IllustrationIcon({
  subject,
  size = 'md',
  state = 'empty',
}: IllustrationIconProps) {
  const design = readIllustrationDesign(size)
  const accent = state == 'error' ? theme.destructive : theme.foreground

  return (
    <Svg height={design.mark} viewBox="0 0 48 48" width={design.mark}>
      {drawSubjectArt(subject, accent)}
    </Svg>
  )
}

function IllustrationArt({ design, size, state, children }: ArtProps) {
  const plateLook = pickPlateLook(size, state)

  return (
    <>
      <IllustrationBackdrop design={design} state={state} />
      <View pointerEvents="box-none" style={looks.center}>
        <View style={plateLook}>{children}</View>
      </View>
    </>
  )
}

export function Illustration({
  subject,
  size = 'md',
  state = 'empty',
  children,
  label = null,
  style,
  entrance = 'rise',
}: IllustrationProps) {
  const design = readIllustrationDesign(size)
  const frameLook = pickFrameLook(size)
  const icon = children ?? (
    <IllustrationIcon size={size} state={state} subject={subject} />
  )
  const art = (
    <IllustrationArt design={design} size={size} state={state}>
      {icon}
    </IllustrationArt>
  )

  if (label == null) {
    return (
      <Entrance preset={entrance} style={[looks.frame, frameLook, style]}>
        <View style={[looks.frame, frameLook]}>{art}</View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[looks.frame, frameLook, style]}>
      <View
        accessibilityLabel={label}
        accessibilityRole="image"
        style={[looks.frame, frameLook]}
      >
        {art}
      </View>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  frame: {
    position: 'relative',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frameSmall: {
    width: 112,
    height: 112,
  },
  frameMedium: {
    width: 176,
    height: 176,
  },
  frameLarge: {
    width: 248,
    height: 248,
  },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plate: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.card,
  },
  plateSmall: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  plateMedium: {
    width: 88,
    height: 88,
    borderRadius: theme.radiusLarge,
  },
  plateLarge: {
    width: 124,
    height: 124,
    borderRadius: 62,
  },
  plateEmpty: {
    borderWidth: 1,
    borderColor: theme.border,
  },
  plateError: {
    borderWidth: 2,
    borderColor: theme.destructive,
  },
})

function pickFrameLook(size: IllustrationSize): ViewStyle {
  switch (size) {
    case 'sm':
      return looks.frameSmall

    case 'md':
      return looks.frameMedium

    case 'lg':
      return looks.frameLarge
  }
}

function pickPlateLook(
  size: IllustrationSize,
  state: IllustrationState,
): StyleProp<ViewStyle> {
  const sizeLook = pickPlateSizeLook(size)
  const stateLook = state == 'error' ? looks.plateError : looks.plateEmpty

  return [looks.plate, sizeLook, stateLook]
}

function pickPlateSizeLook(size: IllustrationSize): ViewStyle {
  switch (size) {
    case 'sm':
      return looks.plateSmall

    case 'md':
      return looks.plateMedium

    case 'lg':
      return looks.plateLarge
  }
}

export function readIllustrationDesign(
  size: IllustrationSize,
): IllustrationDesign {
  switch (size) {
    case 'sm':
      return SMALL_DESIGN

    case 'md':
      return MEDIUM_DESIGN

    case 'lg':
      return LARGE_DESIGN

    default:
      throw new Error('illustration size is unknown')
  }
}

const SMALL_DESIGN: IllustrationDesign = {
  canvas: 112,
  plate: 56,
  mark: 28,
  halo: 42,
  rings: 1,
  layers: 0,
  sparkles: 2,
  ground: false,
}

const MEDIUM_DESIGN: IllustrationDesign = {
  canvas: 176,
  plate: 88,
  mark: 40,
  halo: 70,
  rings: 2,
  layers: 1,
  sparkles: 3,
  ground: false,
}

const LARGE_DESIGN: IllustrationDesign = {
  canvas: 248,
  plate: 124,
  mark: 52,
  halo: 102,
  rings: 3,
  layers: 2,
  sparkles: 5,
  ground: true,
}

const RING_INDICES = [0, 1, 2]
const LAYER_INDICES = [0, 1]

const SPARKLE_SPOTS: readonly SparkleSpot[] = [
  { x: 0.16, y: 0.24 },
  { x: 0.84, y: 0.32 },
  { x: 0.2, y: 0.78 },
  { x: 0.8, y: 0.74 },
  { x: 0.5, y: 0.1 },
]

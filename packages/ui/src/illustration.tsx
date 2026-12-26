import type { ReactElement, ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import {
  type IllustrationDesign,
  type IllustrationLayout,
  type IllustrationSize,
  type IllustrationSpot,
  listIllustrationLayers,
  listIllustrationRings,
  listIllustrationSparks,
  readIllustrationDesign,
} from './illustration-registry'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type IllustrationSubject = 'box' | 'cloud' | 'credit-card' | 'documents'
export type IllustrationStatus = 'empty' | 'error'

export {
  type IllustrationDesign,
  type IllustrationSize,
  readIllustrationDesign,
} from './illustration-registry'

export interface IllustrationProps {
  subject: IllustrationSubject
  size?: IllustrationSize
  status?: IllustrationStatus
  children?: ReactNode
  label?: string | null
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface IllustrationIconProps {
  subject: IllustrationSubject
  size?: IllustrationSize
  status?: IllustrationStatus
}

interface BackdropProps {
  design: IllustrationDesign
  state: IllustrationStatus
}

interface RingProps {
  design: IllustrationDesign
  accent: string
  index: number
}

interface SparkleProps {
  design: IllustrationDesign
  accent: string
  spot: IllustrationSpot
}

interface ArtProps {
  design: IllustrationLayout
  state: IllustrationStatus
  children: ReactNode
}

function IllustrationBackdrop({ design, state }: BackdropProps) {
  const theme = useTheme()
  const accent = state == 'error' ? theme.destructive : theme.primaryInk
  const middle = design.canvas / 2
  const rings = listIllustrationRings(design)
  const layers = listIllustrationLayers(design)
  const sparkles = listIllustrationSparks(design)

  return (
    <Svg
      height={design.canvas}
      viewBox={`0 0 ${design.canvas} ${design.canvas}`}
      width={design.canvas}
    >
      <Circle cx={middle} cy={middle} fill={theme.secondary} r={design.halo} />

      {rings.map(function insertRing(index) {
        return (
          <IllustrationRing
            key={index}
            accent={accent}
            design={design}
            index={index}
          />
        )
      })}

      {layers.map(function insertLayer(index) {
        return drawLayer(design, index, theme)
      })}

      {drawGround(design, theme)}

      {sparkles.map(function insertSparkle(spot) {
        return (
          <IllustrationSparkle
            key={`${spot.x}-${spot.y}`}
            accent={accent}
            design={design}
            spot={spot}
          />
        )
      })}
    </Svg>
  )
}

function drawSubjectArt(
  subject: IllustrationSubject,
  accent: string,
  theme: Theme,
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
  status = 'empty',
}: IllustrationIconProps) {
  const theme = useTheme()
  const design = readIllustrationDesign(size)
  const accent = status == 'error' ? theme.destructive : theme.foreground

  return (
    <Svg height={design.mark} viewBox={design.markViewBox} width={design.mark}>
      {drawSubjectArt(subject, accent, theme)}
    </Svg>
  )
}

function IllustrationArt({ design, state, children }: ArtProps) {
  const looks = useLooks(describeLooks)
  const plateLook = pickPlateLook(design, state, looks)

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
  status = 'empty',
  children,
  label = null,
  style,
  entrance = 'rise',
}: IllustrationProps) {
  const looks = useLooks(describeLooks)
  const design = readIllustrationDesign(size)
  const frameLook = pickFrameLook(design)
  const icon = children ?? (
    <IllustrationIcon size={size} status={status} subject={subject} />
  )
  const art = (
    <IllustrationArt design={design} state={status}>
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

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    frame: {
      position: 'relative',
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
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
    plateEmpty: {
      borderWidth: 1,
      borderColor: theme.border,
    },
    plateError: {
      borderWidth: 2,
      borderColor: theme.destructive,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function drawGround(
  design: IllustrationDesign,
  theme: Theme,
): ReactElement | null {
  const isMissing = design.ground == false

  if (isMissing) {
    return null
  }

  const middle = design.canvas / 2
  const groundY = middle + design.plate / 2 + 20
  const groundCurve = middle + design.plate / 2 + 34

  return (
    <Path
      d={`M ${middle - design.halo} ${groundY} Q ${middle} ${groundCurve} ${middle + design.halo} ${groundY}`}
      fill="none"
      stroke={theme.border}
      strokeWidth={2}
    />
  )
}

function IllustrationRing({ design, accent, index }: RingProps) {
  const theme = useTheme()
  const ringSpacing = 8
  const radius = design.halo + index * ringSpacing
  let stroke = theme.border

  if (index == 0) {
    stroke = accent
  }

  return (
    <Circle
      cx={design.canvas / 2}
      cy={design.canvas / 2}
      fill="none"
      r={radius}
      stroke={stroke}
      strokeWidth={1}
    />
  )
}

function drawLayer(design: IllustrationDesign, index: number, theme: Theme) {
  const layerStep = 8
  const side = design.plate - (index + 1) * layerStep
  const shift = (index + 1) * 9
  const middle = design.canvas / 2

  return (
    <Rect
      fill={theme.card}
      height={side}
      key={index}
      rx={theme.radiusLarge}
      stroke={theme.border}
      strokeWidth={1}
      width={side}
      x={middle - side / 2 + shift}
      y={middle - side / 2 - shift}
    />
  )
}

function IllustrationSparkle({ design, accent, spot }: SparkleProps) {
  const x = Math.round(spot.x * design.canvas)
  const y = Math.round(spot.y * design.canvas)
  const arm = 4

  return (
    <Path
      d={`M ${x - arm} ${y} H ${x + arm} M ${x} ${y - arm} V ${y + arm}`}
      fill="none"
      stroke={accent}
      strokeLinecap="round"
      strokeWidth={1.5}
    />
  )
}

function pickFrameLook(design: IllustrationLayout): ViewStyle {
  return {
    width: design.frame,
    height: design.frame,
    borderRadius: design.frameRadius,
  }
}

function pickPlateLook(
  design: IllustrationLayout,
  state: IllustrationStatus,
  looks: Looks,
): StyleProp<ViewStyle> {
  const stateLook = state == 'error' ? looks.plateError : looks.plateEmpty

  return [
    looks.plate,
    {
      width: design.plate,
      height: design.plate,
      borderRadius: design.plateRadius,
    },
    stateLook,
  ]
}

prepareLooks(describeLooks)

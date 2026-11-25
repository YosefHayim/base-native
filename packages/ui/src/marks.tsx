import type { ReactNode } from 'react'
import { Platform } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'

import { theme } from './theme'

const FILL_NONE = 'none'
const MARK_SIZE = 16
const PIP_RADIUS = 1
const ROUND_STROKE = 'round' as const
const STROKE_WIDTH = 2
const VIEW_BOX = '0 0 24 24'

interface MarkProps {
  color?: string
  size?: number
}

interface MarkFrameProps {
  children: ReactNode
  size: number
}

interface StrokePathProps {
  color: string
  d: string
}

interface StrokeRingProps {
  color: string
  cx: number
  cy: number
  r: number
}

interface FilledCircleProps {
  color: string
  cx: number
  cy: number
  r: number
}

export function SearchMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  const searchRadius = 8

  return (
    <MarkFrame size={size}>
      <StrokeRing color={color} cx={11} cy={11} r={searchRadius} />
      <StrokePath color={color} d="m21 21-4.3-4.3" />
    </MarkFrame>
  )
}

export function ChevronDownMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  return (
    <MarkFrame size={size}>
      <StrokePath color={color} d="m6 9 6 6 6-6" />
    </MarkFrame>
  )
}

export function ChevronUpMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  return (
    <MarkFrame size={size}>
      <StrokePath color={color} d="m18 15-6-6-6 6" />
    </MarkFrame>
  )
}

export function ChevronLeftMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  return (
    <MarkFrame size={size}>
      <StrokePath color={color} d="m15 18-6-6 6-6" />
    </MarkFrame>
  )
}

export function ChevronRightMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  return (
    <MarkFrame size={size}>
      <StrokePath color={color} d="m9 18 6-6-6-6" />
    </MarkFrame>
  )
}

export function CloseMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  return (
    <MarkFrame size={size}>
      <StrokePath color={color} d="M18 6 6 18" />
      <StrokePath color={color} d="m6 6 12 12" />
    </MarkFrame>
  )
}

export function EllipsisMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  return (
    <MarkFrame size={size}>
      <FilledCircle color={color} cx={5} cy={12} r={PIP_RADIUS} />
      <FilledCircle color={color} cx={12} cy={12} r={PIP_RADIUS} />
      <FilledCircle color={color} cx={19} cy={12} r={PIP_RADIUS} />
    </MarkFrame>
  )
}

export function MenuMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  return (
    <MarkFrame size={size}>
      <StrokePath color={color} d="M4 6h16" />
      <StrokePath color={color} d="M4 12h16" />
      <StrokePath color={color} d="M4 18h16" />
    </MarkFrame>
  )
}

export function GripMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  return (
    <MarkFrame size={size}>
      <FilledCircle color={color} cx={9} cy={5} r={PIP_RADIUS} />
      <FilledCircle color={color} cx={9} cy={12} r={PIP_RADIUS} />
      <FilledCircle color={color} cx={9} cy={19} r={PIP_RADIUS} />
      <FilledCircle color={color} cx={15} cy={5} r={PIP_RADIUS} />
      <FilledCircle color={color} cx={15} cy={12} r={PIP_RADIUS} />
      <FilledCircle color={color} cx={15} cy={19} r={PIP_RADIUS} />
    </MarkFrame>
  )
}

export function ArrowUpMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  return (
    <MarkFrame size={size}>
      <StrokePath color={color} d="M12 19V5" />
      <StrokePath color={color} d="m5 12 7-7 7 7" />
    </MarkFrame>
  )
}

export function ArrowDownMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  return (
    <MarkFrame size={size}>
      <StrokePath color={color} d="M12 5v14" />
      <StrokePath color={color} d="m19 12-7 7-7-7" />
    </MarkFrame>
  )
}

export function DotMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  const dotRadius = 4

  return (
    <MarkFrame size={size}>
      <FilledCircle color={color} cx={12} cy={12} r={dotRadius} />
    </MarkFrame>
  )
}

export function PlusMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  return (
    <MarkFrame size={size}>
      <StrokePath color={color} d="M5 12h14" />
      <StrokePath color={color} d="M12 5v14" />
    </MarkFrame>
  )
}

export function InfoMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  const infoRadius = 10

  return (
    <MarkFrame size={size}>
      <StrokeRing color={color} cx={12} cy={12} r={infoRadius} />
      <StrokePath color={color} d="M12 16v-4" />
      <StrokePath color={color} d="M12 8h.01" />
    </MarkFrame>
  )
}

export function WarningMark({
  color = theme.foreground,
  size = MARK_SIZE,
}: MarkProps) {
  return (
    <MarkFrame size={size}>
      <StrokePath
        color={color}
        d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"
      />
      <StrokePath color={color} d="M12 9v4" />
      <StrokePath color={color} d="M12 17h.01" />
    </MarkFrame>
  )
}

function MarkFrame({ children, size }: MarkFrameProps) {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return (
      <Svg fill={FILL_NONE} height={size} viewBox={VIEW_BOX} width={size}>
        {children}
      </Svg>
    )
  }

  return (
    <Svg
      accessible={false}
      fill={FILL_NONE}
      height={size}
      viewBox={VIEW_BOX}
      width={size}
    >
      {children}
    </Svg>
  )
}

function StrokePath({ color, d }: StrokePathProps) {
  return (
    <Path
      d={d}
      fill={FILL_NONE}
      stroke={color}
      strokeLinecap={ROUND_STROKE}
      strokeLinejoin={ROUND_STROKE}
      strokeWidth={STROKE_WIDTH}
    />
  )
}

function StrokeRing({ color, cx, cy, r }: StrokeRingProps) {
  return (
    <Circle
      cx={cx}
      cy={cy}
      fill={FILL_NONE}
      r={r}
      stroke={color}
      strokeLinecap={ROUND_STROKE}
      strokeLinejoin={ROUND_STROKE}
      strokeWidth={STROKE_WIDTH}
    />
  )
}

function FilledCircle({ color, cx, cy, r }: FilledCircleProps) {
  return (
    <Circle
      cx={cx}
      cy={cy}
      fill={color}
      r={r}
      stroke={color}
      strokeLinecap={ROUND_STROKE}
      strokeLinejoin={ROUND_STROKE}
      strokeWidth={STROKE_WIDTH}
    />
  )
}

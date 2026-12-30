import { type ReactNode, useId } from 'react'
import { Platform, StyleSheet } from 'react-native'
import Svg, {
  ClipPath,
  Defs,
  G,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg'

import { useDesign } from '../design/design-provider'

export type SealPart = 'whole' | 'upperHalf' | 'lowerHalf'

interface SheetProps {
  children: ReactNode
}

interface SoftShadowProps {
  shape: string
}

interface FadeProps {
  id: string
  color: string
  topOpacity: number
  bottomOpacity: number
}

interface SealDrawingProps {
  part: SealPart
  letter: string
}

// Every part is drawn on the same sheet, so the parts always fit together.
const SHEET = '0 0 340 221'

const BODY =
  'M7 0 H333 Q340 0 340 7 V214 Q340 221 333 221 H7 Q0 221 0 214 V7 Q0 0 7 0 Z'
const TOP_FLAP =
  'M7 0 H333 Q340 0 339 5 L334 10 L186 119 Q170 131 154 119 L6 10 L1 5 Q0 0 7 0 Z'
const INSIDE_LINING = 'M13 0.8 H327 L300 140 H40 Z'
const TOP_FLAP_LINING = 'M13 0 H327 L186 104 Q170 115 154 104 Z'
const LEFT_FLAP = 'M0 5 L4 7 L166 113 Q176 120 166 127 L4 219 Q0 217 0 212 Z'
const RIGHT_FLAP =
  'M340 5 L336 7 L174 113 Q164 120 174 127 L336 219 Q340 217 340 212 Z'
const BOTTOM_FLAP =
  'M3 219 L153 107 Q170 94 187 107 L337 219 Q335 221 332 221 H8 Q5 221 3 219 Z'

// Light and shade belong to the paper and the wax, so they are the same in
// every design and only as strong as the color under them allows.
const SHADE = '#000000'
const LIGHT = '#ffffff'

const SHEET_SPAN = 224
const LINING_LINE_GAP = 9
const LINING_LINE_COUNT = 64
const LINING_LINES = drawLiningLines()

function EnvelopeSheet({ children }: SheetProps) {
  return (
    <Svg height="100%" style={styles.sheet} viewBox={SHEET} width="100%">
      {children}
    </Svg>
  )
}

export function EnvelopeInside() {
  const design = useDesign()
  const paintId = usePaintId()

  return (
    <EnvelopeSheet>
      <Defs>
        <Fade
          bottomOpacity={0.1}
          color={SHADE}
          id={`${paintId}-shade`}
          topOpacity={0.42}
        />
        <ClipPath id={`${paintId}-lining`}>
          <Path d={INSIDE_LINING} />
        </ClipPath>
      </Defs>

      <Path d={BODY} fill={design.secondary} />
      <Path d={BODY} fill={SHADE} fillOpacity={0.06} />
      <Path d={INSIDE_LINING} fill={design.primary} />
      <Path
        clipPath={`url(#${paintId}-lining)`}
        d={LINING_LINES}
        stroke={design.primaryForeground}
        strokeOpacity={0.2}
        strokeWidth={0.8}
      />
      <Path d={INSIDE_LINING} fill={`url(#${paintId}-shade)`} />
    </EnvelopeSheet>
  )
}

export function OpenFlapDrawing() {
  const design = useDesign()
  const paintId = usePaintId()

  return (
    <EnvelopeSheet>
      <Defs>
        <ClipPath id={`${paintId}-lining`}>
          <Path d={TOP_FLAP_LINING} />
        </ClipPath>
        <Fade
          bottomOpacity={0}
          color={SHADE}
          id={`${paintId}-shade`}
          topOpacity={0.3}
        />
      </Defs>

      <Path d={TOP_FLAP} fill={design.secondary} />
      <Path d={TOP_FLAP_LINING} fill={design.primary} />
      <Path
        clipPath={`url(#${paintId}-lining)`}
        d={LINING_LINES}
        stroke={design.primaryForeground}
        strokeOpacity={0.2}
        strokeWidth={0.8}
      />
      <Path d={TOP_FLAP} fill={`url(#${paintId}-shade)`} />
      <Path d={TOP_FLAP} fill="none" stroke={design.border} strokeWidth={1} />
    </EnvelopeSheet>
  )
}

export function PocketDrawing() {
  const design = useDesign()
  const paintId = usePaintId()

  return (
    <EnvelopeSheet>
      <Defs>
        <Fade
          bottomOpacity={0.1}
          color={SHADE}
          id={`${paintId}-side`}
          topOpacity={0.03}
        />
        <Fade
          bottomOpacity={0.07}
          color={SHADE}
          id={`${paintId}-bottom`}
          topOpacity={0}
        />
        <ClipPath id={`${paintId}-body`}>
          <Path d={BODY} />
        </ClipPath>
      </Defs>

      <G clipPath={`url(#${paintId}-body)`}>
        <SoftShadow shape={LEFT_FLAP} />
        <Path d={LEFT_FLAP} fill={design.secondary} />
        <Path d={LEFT_FLAP} fill={`url(#${paintId}-side)`} />
        <FoldLight shape={LEFT_FLAP} />

        <SoftShadow shape={RIGHT_FLAP} />
        <Path d={RIGHT_FLAP} fill={design.secondary} />
        <Path d={RIGHT_FLAP} fill={`url(#${paintId}-side)`} />
        <FoldLight shape={RIGHT_FLAP} />

        <SoftShadow shape={BOTTOM_FLAP} />
        <Path d={BOTTOM_FLAP} fill={design.secondary} />
        <Path d={BOTTOM_FLAP} fill={`url(#${paintId}-bottom)`} />
        <FoldLight shape={BOTTOM_FLAP} />
      </G>
    </EnvelopeSheet>
  )
}

export function FlapShadowDrawing() {
  const paintId = usePaintId()

  return (
    <EnvelopeSheet>
      <Defs>
        <ClipPath id={`${paintId}-body`}>
          <Path d={BODY} />
        </ClipPath>
      </Defs>

      <G clipPath={`url(#${paintId}-body)`}>
        <G transform="translate(0 2.5)">
          <SoftShadow shape={TOP_FLAP} />
        </G>
      </G>
    </EnvelopeSheet>
  )
}

export function ClosedFlapDrawing() {
  const design = useDesign()
  const paintId = usePaintId()

  return (
    <EnvelopeSheet>
      <Defs>
        <Fade
          bottomOpacity={0}
          color={LIGHT}
          id={`${paintId}-light`}
          topOpacity={0.16}
        />
      </Defs>

      <Path d={TOP_FLAP} fill={design.secondary} />
      <Path d={TOP_FLAP} fill={`url(#${paintId}-light)`} />
      <FoldLight shape={TOP_FLAP} />
    </EnvelopeSheet>
  )
}

export function FlapShadeDrawing() {
  return (
    <EnvelopeSheet>
      <Path d={TOP_FLAP} fill={SHADE} />
    </EnvelopeSheet>
  )
}

const SEAL_PLACE = 'translate(170 117)'
const SEAL_RADIUS = 30
const SEAL_LETTER_SIZE = 25
export const SEAL_LETTER_FONT = pickSealLetterFont()

// Wax runs out unevenly under the stamp.
const WAX_EDGE = [1, 0.95, 1.02, 0.96, 1.04, 0.97, 0.94, 1.03, 0.98, 1.05, 0.95]
const WAX_SHAPE = drawWaxShape()

const CRACK = 'L-36 2 L-24 -4 L-15 3 L-5 -3 L4 4 L13 -2 L23 4 L36 -1'
const UPPER_HALF = `M-36 -40 ${CRACK} L36 -40 Z`
const LOWER_HALF = `M-36 40 ${CRACK} L36 40 Z`

export function SealDrawing({ part, letter }: SealDrawingProps) {
  const design = useDesign()
  const paintId = usePaintId()
  const letterBaseline = SEAL_LETTER_SIZE * 0.35

  return (
    <EnvelopeSheet>
      <Defs>
        <ClipPath id={`${paintId}-half`}>
          <Path d={pickSealShape(part)} />
        </ClipPath>
        <LinearGradient id={`${paintId}-body`} x1="0.2" x2="0.7" y1="0" y2="1">
          <Stop offset="0" stopColor={LIGHT} stopOpacity={0.34} />
          <Stop offset="0.45" stopColor={LIGHT} stopOpacity={0.06} />
          <Stop offset="0.6" stopColor={SHADE} stopOpacity={0.04} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.34} />
        </LinearGradient>
        <LinearGradient id={`${paintId}-stamp`} x1="0.2" x2="0.7" y1="0" y2="1">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.34} />
          <Stop offset="0.5" stopColor={SHADE} stopOpacity={0.1} />
          <Stop offset="1" stopColor={LIGHT} stopOpacity={0.14} />
        </LinearGradient>
        <LinearGradient id={`${paintId}-rim`} x1="0.2" x2="0.7" y1="0" y2="1">
          <Stop offset="0" stopColor={SHADE} stopOpacity={0.5} />
          <Stop offset="0.5" stopColor={SHADE} stopOpacity={0.05} />
          <Stop offset="1" stopColor={LIGHT} stopOpacity={0.55} />
        </LinearGradient>
      </Defs>

      <G transform={SEAL_PLACE}>
        <G clipPath={`url(#${paintId}-half)`}>
          <G transform="translate(0 2)">
            <SoftShadow shape={WAX_SHAPE} />
          </G>

          <Path d={WAX_SHAPE} fill={design.primary} />
          <Path d={WAX_SHAPE} fill={`url(#${paintId}-body)`} />
          <Path
            d={STAMP_SHAPE}
            fill={`url(#${paintId}-stamp)`}
            stroke={`url(#${paintId}-rim)`}
            strokeWidth={1.2}
          />
          <Path
            d={WAX_GLINT}
            fill="none"
            stroke={LIGHT}
            strokeLinecap="round"
            strokeOpacity={0.5}
            strokeWidth={1.6}
          />

          <SvgText
            fill={SHADE}
            fillOpacity={0.35}
            fontFamily={SEAL_LETTER_FONT}
            fontSize={SEAL_LETTER_SIZE}
            textAnchor="middle"
            x={0}
            y={letterBaseline + 1}
          >
            {letter}
          </SvgText>
          <SvgText
            fill={design.primaryForeground}
            fontFamily={SEAL_LETTER_FONT}
            fontSize={SEAL_LETTER_SIZE}
            textAnchor="middle"
            x={0}
            y={letterBaseline}
          >
            {letter}
          </SvgText>
        </G>
      </G>
    </EnvelopeSheet>
  )
}

const STAMP_SHAPE = 'M-22 0 A22 22 0 1 1 22 0 A22 22 0 1 1 -22 0 Z'
const WAX_GLINT = 'M-24 -10 A26 26 0 0 1 -9 -24.4'

// Wide faint strokes under a shape look like a soft shadow, and need no filter,
// which phones do not draw.
function SoftShadow({ shape }: SoftShadowProps) {
  return (
    <>
      <Path
        d={shape}
        fill="none"
        stroke={SHADE}
        strokeOpacity={0.025}
        strokeWidth={11}
      />
      <Path
        d={shape}
        fill="none"
        stroke={SHADE}
        strokeOpacity={0.04}
        strokeWidth={6.5}
      />
      <Path
        d={shape}
        fill="none"
        stroke={SHADE}
        strokeOpacity={0.08}
        strokeWidth={3}
      />
    </>
  )
}

function FoldLight({ shape }: SoftShadowProps) {
  return (
    <Path
      d={shape}
      fill="none"
      stroke={LIGHT}
      strokeOpacity={0.22}
      strokeWidth={1}
    />
  )
}

function Fade({ id, color, topOpacity, bottomOpacity }: FadeProps) {
  return (
    <LinearGradient id={id} x1="0" x2="0" y1="0" y2="1">
      <Stop offset="0" stopColor={color} stopOpacity={topOpacity} />
      <Stop offset="1" stopColor={color} stopOpacity={bottomOpacity} />
    </LinearGradient>
  )
}

// A paint address breaks on the colons that useId puts in.
function usePaintId(): string {
  const reactId = useId()

  return `envelope-${reactId.replaceAll(':', '')}`
}

function pickSealShape(part: SealPart): string {
  switch (part) {
    case 'whole':
      return 'M-40 -40 H40 V44 H-40 Z'

    case 'upperHalf':
      return UPPER_HALF

    case 'lowerHalf':
      return LOWER_HALF
  }
}

function pickSealLetterFont(): string {
  switch (Platform.OS) {
    case 'android':
      return 'serif'

    case 'web':
      return 'Georgia, serif'

    default:
      return 'Georgia'
  }
}

function drawLiningLines(): string {
  const lineNumbers = [...Array(LINING_LINE_COUNT).keys()]

  const lines = lineNumbers.map(function drawLine(lineNumber) {
    const start = lineNumber * LINING_LINE_GAP - SHEET_SPAN

    return `M${start} ${SHEET_SPAN} l${SHEET_SPAN} -${SHEET_SPAN}`
  })

  return lines.join(' ')
}

// Goes smoothly past each corner: a curve from the middle of one side to the
// middle of the next.
function drawWaxShape(): string {
  const corners = WAX_EDGE.map(function placeCorner(reach, index) {
    const angle = (index / WAX_EDGE.length) * 2 * Math.PI
    const distance = SEAL_RADIUS * reach * 1.04

    return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance }
  })

  const curves = corners.map(function drawCurve(corner, index) {
    const nextCorner = corners[(index + 1) % corners.length] ?? corner
    const middleX = (corner.x + nextCorner.x) / 2
    const middleY = (corner.y + nextCorner.y) / 2

    return `${roundPlace(corner.x)} ${roundPlace(corner.y)} ${roundPlace(middleX)} ${roundPlace(middleY)}`
  })

  const lastCurve = curves.at(-1) ?? ''
  const start = lastCurve.split(' ').slice(2).join(' ')

  return `M${start} Q${curves.join(' Q')} Z`
}

// Browsers disagree about the last digits of a sine, and the page from the
// server must match.
function roundPlace(place: number): number {
  return Math.round(place * 10) / 10
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    top: 0,
    start: 0,
    overflow: 'visible',
  },
})

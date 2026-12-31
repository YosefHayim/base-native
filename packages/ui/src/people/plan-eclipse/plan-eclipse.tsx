import { useId } from 'react'
import { Animated, StyleSheet } from 'react-native'
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
  Text,
  TextPath,
} from 'react-native-svg'

import type { Design } from '../../design/design/design'
import { useDesign } from '../../design/design-provider'
import { mixColors } from '../../design/mix-colors'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { usePlanArrival } from '../avatar/plan-arrival'
import type {
  PlanDrawingProps,
  PlanLook,
  PlanPattern,
} from '../avatar/plan-look'
import { placeOnTurn } from '../avatar/plan-rim'
import { PlanWarning } from '../avatar/plan-warning'
import { canStandOnCurve, fitCurvedWord } from './curved-word'
import { type Crescent, engraveCrescent, measureThickness } from './engravings'
import { WORD_FONT } from './word-font'

// A disc of enamel rises from behind the picture, with the plan engraved in it.
export const eclipsePlans: PlanLook = {
  name: 'eclipse',
  Above: EclipseWarning,
  Behind: EclipseDisc,
}

// Deep and cool with a pale metal edge, so nothing looks like a card table.
const ENAMELS: Readonly<Record<PlanPattern, string>> = {
  rays: '#36455a',
  lines: '#1c2f86',
  waves: '#0d5a69',
  marks: '#5a3570',
}

const PALE_METAL = '#e3e8f0'
const DULL_METAL = '#8f9bb0'
const UPPER_RIGHT = -Math.PI / 4
const UPPER_LEFT = (-3 * Math.PI) / 4
const QUARTER_TURN = Math.PI / 2

const FINE_LINES = { edge: 1.1, engraving: 0.35, strength: 0.6 }
const FEW_LINES = { edge: 0.9, engraving: 0.75, strength: 0.9 }

// On a large picture the word says it. On a small one a sign has to.
function EclipseWarning(props: PlanDrawingProps) {
  if (props.state != 'paymentFailed' || props.size == 'xl') {
    return null
  }

  return <PlanWarning {...props} />
}

function EclipseDisc(props: PlanDrawingProps) {
  const design = useDesign()
  // A paint address breaks on the colons that useId puts in.
  const id = `eclipse-${useId().replaceAll(':', '')}`
  const { size, avatarSide, pattern, label } = props
  const { arrival } = usePlanArrival(size)
  const isLarge = size == 'xl'
  const { crescent, across, down } = usePlaceOfDisc(props)
  const middle = avatarSide / 2
  const paint = paintDisc(props, design)
  let lines = FEW_LINES

  if (isLarge) {
    lines = FINE_LINES
  }

  const word = placeWord({ crescent, avatarSide, label, isLarge })
  const engraving = engraveCrescent({
    crescent,
    pattern,
    isLarge,
    wordHalfTurn: word.halfTurn,
  })
  const translateX = Animated.multiply(arrival, across)
  const translateY = Animated.multiply(arrival, down)

  return (
    <Animated.View
      style={[styles.disc, { transform: [{ translateX }, { translateY }] }]}
    >
      <Svg height={avatarSide} width={avatarSide}>
        <Defs>
          <LinearGradient id={`${id}-enamel`} x1="0" x2="1" y1="0" y2="1">
            <Stop offset={0.05} stopColor={paint.litEnamel} />
            <Stop offset={0.5} stopColor={paint.enamel} />
            <Stop offset={0.95} stopColor={paint.litEnamel} />
          </LinearGradient>
          {word.shownWord != '' && <Path d={word.line} id={`${id}-line`} />}
        </Defs>
        <Circle
          cx={middle}
          cy={middle}
          fill={`url(#${id}-enamel)`}
          r={crescent.discRadius - lines.edge / 2}
          stroke={paint.edge}
          strokeWidth={lines.edge}
        />
        {paint.engraving != null && (
          <Path
            d={engraving}
            fill="none"
            stroke={paint.engraving}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity={lines.strength}
            strokeWidth={lines.engraving}
          />
        )}
        {word.shownWord != '' && (
          <Text
            fill={paint.word}
            fontFamily={WORD_FONT}
            fontSize={word.letterSize}
            fontWeight="600"
            letterSpacing={word.letterSize * 0.22}
            textAnchor="middle"
          >
            <TextPath href={`#${id}-line`} startOffset="50%">
              {word.shownWord}
            </TextPath>
          </Text>
        )}
      </Svg>
    </Animated.View>
  )
}

function usePlaceOfDisc({ avatarSide, corner }: PlanDrawingProps) {
  const isRightToLeft = useRightToLeft()
  const isOnRight = (corner == 'end') != isRightToLeft
  const middle = avatarSide / 2
  // Enough for a line of engraving on the smallest picture.
  const rise = Math.max(5.2, avatarSide * 0.165)
  let direction = UPPER_LEFT

  if (isOnRight) {
    direction = UPPER_RIGHT
  }

  const across = Math.cos(direction) * rise
  const down = Math.sin(direction) * rise
  const crescent: Crescent = {
    pictureX: middle - across,
    pictureY: middle - down,
    pictureRadius: middle,
    discRadius: middle * 0.985,
    rise,
    direction,
  }

  return { crescent, across, down }
}

// A trial is the engraving without the enamel, and an ended plan an empty line.
function paintDisc(
  { state, pattern, color }: PlanDrawingProps,
  design: Design,
) {
  const enamel = color ?? ENAMELS[pattern]
  const metalOfTrial = mixColors({ from: enamel, to: DULL_METAL, share: 0.45 })

  switch (state) {
    case 'active':
    case 'team':
      return {
        enamel,
        litEnamel: mixColors({ from: enamel, to: '#ffffff', share: 0.2 }),
        edge: PALE_METAL,
        engraving: PALE_METAL,
        word: '#ffffff',
      }

    case 'trial':
      return {
        enamel: design.background,
        litEnamel: design.background,
        edge: metalOfTrial,
        engraving: metalOfTrial,
        word: design.foreground,
      }

    case 'paymentFailed':
      return {
        enamel: design.destructive,
        litEnamel: design.destructive,
        edge: PALE_METAL,
        engraving: undefined,
        word: design.destructiveForeground,
      }

    case 'ended':
      return {
        enamel: design.background,
        litEnamel: design.background,
        edge: design.mutedForeground,
        engraving: undefined,
        word: design.mutedForeground,
      }
  }
}

interface WordInCrescent {
  crescent: Crescent
  avatarSide: number
  label: string
  isLarge: boolean
}

// How high a capital letter is, as a share of the letter size.
const CAPITAL_HEIGHT = 0.7

function placeWord({ crescent, avatarSide, label, isLarge }: WordInCrescent) {
  const letterSize = avatarSide * 0.074

  if (isLarge == false || canStandOnCurve(label) == false) {
    return { shownWord: '', halfTurn: 0, line: '', letterSize }
  }

  const { pictureX, pictureY, pictureRadius, direction } = crescent
  const thickness = measureThickness(crescent, 0)
  const roomBelow = (thickness - letterSize * CAPITAL_HEIGHT) / 2
  const curveRadius = pictureRadius + roomBelow
  const { shownWord, halfTurn } = fitCurvedWord({
    word: label.toUpperCase(),
    letterSize,
    curveRadius,
  })
  const curve = { middleX: pictureX, middleY: pictureY, radius: curveRadius }
  const start = placeOnTurn({ ...curve, angle: direction - QUARTER_TURN })
  const end = placeOnTurn({ ...curve, angle: direction + QUARTER_TURN })
  const line = `M${start}A${curveRadius} ${curveRadius} 0 0 1 ${end}`

  return { shownWord, halfTurn, line, letterSize }
}

const styles = StyleSheet.create({
  disc: StyleSheet.absoluteFill,
})

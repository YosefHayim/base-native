import { createContext, useContext, useMemo } from 'react'
import Svg, { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import {
  createNeedleField,
  moveNeedles,
  type NeedleField,
  readRestingTurn,
} from './compass-field-needles'
import { drawNeedles, SHEET_SIDE } from './compass-field-picture'
import { type SceneMoment, useLivingPicture } from './use-living-picture'
import {
  type DrawingProps,
  VoiceDrawingFrame,
  type VoiceDrawingProps,
} from './voice-drawing'

import type { VoiceOrbState } from './voice-orb-motion'

export type { VoiceOrbSize } from './voice-drawing'
export type { VoiceOrbState }

interface CompassFieldProps extends VoiceDrawingProps {
  // Where the needles rest, in degrees: 0 is up, 90 is right.
  pointsTo?: number
}

const PointsToContext = createContext(0)

export function CompassField({ pointsTo = 0, ...props }: CompassFieldProps) {
  return (
    <PointsToContext value={pointsTo}>
      <VoiceDrawingFrame {...props} Drawing={NeedleDrawing} />
    </PointsToContext>
  )
}

function NeedleDrawing({ state, level, size, area }: DrawingProps) {
  const design = useDesign()
  const pointsTo = useContext(PointsToContext)
  const needleDrawing = useMemo(
    function describeDrawing() {
      return {
        createScene(firstState: VoiceOrbState) {
          return createNeedleField(firstState, pointsTo)
        },
        // The needles keep their weight, so they swing over to a new place.
        moveScene(field: NeedleField, moment: SceneMoment) {
          field.restingTurn = readRestingTurn(pointsTo)
          moveNeedles(field, moment)
        },
        drawScene: drawNeedles,
      }
    },
    [pointsTo],
  )
  const picture = useLivingPicture(needleDrawing, { state, level, size, area })

  return (
    <Svg
      aria-hidden
      height="100%"
      viewBox={`0 0 ${SHEET_SIDE} ${SHEET_SIDE}`}
      width="100%"
    >
      <Path
        d={picture.trailing}
        fill={design.foreground}
        opacity={0.32 - picture.softness * 0.08}
        stroke={design.foreground}
        strokeWidth={picture.outline}
      />
      <Path
        d={picture.pointing}
        fill={design.foreground}
        opacity={0.9 - picture.softness * SOFTEST}
        stroke={design.foreground}
        strokeWidth={picture.outline}
      />
      <Path
        d={picture.lit}
        fill={design.primaryInk}
        stroke={design.primaryInk}
        strokeWidth={picture.outline}
      />
    </Svg>
  )
}

// The resting needles step back, so the voice shows without a color too.
const SOFTEST = 0.36

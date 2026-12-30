import { StyleSheet } from 'react-native'
import { Circle, G, Path } from 'react-native-svg'

import { useDesign } from '../design/touchmade'
import {
  type LessonPathProps,
  LessonPathRoot,
  useLessonPath,
} from './lesson-path-parts'
import {
  drawHillRing,
  drawTrail,
  isOnStartSide,
  type LessonStep,
  placeStop,
  readTrailPoint,
} from './lesson-path-trail'

export type {
  LessonStep,
  LessonStepKind,
  LessonStepState,
} from './lesson-path-trail'

export function LessonPath(settings: LessonPathProps) {
  return (
    <LessonPathRoot
      {...settings}
      drawingStyle={styles.drawing}
      frameStyle={styles.frame}
      mirroredStyle={styles.mirrored}
    >
      <Hills />
      <Trail />
    </LessonPathRoot>
  )
}

// The way: dotted where it is still to walk, a full line where it was walked.
function Trail() {
  const design = useDesign()
  const { steps, walked, width, isWalking } = useLessonPath()
  const lastStop = steps.length - 1
  const walker = readTrailPoint(walked, width)

  return (
    <G fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path
        d={drawTrail({ from: walked, to: lastStop, width })}
        stroke={design.switchTrack}
        strokeDasharray="0.1 8"
        strokeWidth={3}
      />
      <Path
        d={drawTrail({ from: 0, to: walked, width })}
        stroke={design.primary}
        strokeWidth={3}
      />
      {isWalking && (
        <Circle
          cx={walker.x}
          cy={walker.y}
          fill={design.primary}
          r={7}
          stroke={design.background}
          strokeWidth={2.5}
        />
      )}
    </G>
  )
}

// Height lines of a map around every test and reward: these are the summits of
// the way. They lie under the words, so they stay very quiet.
function Hills() {
  const design = useDesign()
  const { steps, width } = useLessonPath()

  return (
    <G fill="none" stroke={design.border} strokeWidth={1}>
      {steps.map(function drawHill(step, index) {
        const stepBefore = steps[index - 1]

        // Height lines never cross on a map, so two summits in a row share one.
        if (isSummit(step) == false || isSummit(stepBefore)) {
          return null
        }

        const stop = placeStop(index, width)
        let center = { ...stop, x: stop.x + width * 0.1 }

        if (isOnStartSide(index)) {
          center = { ...stop, x: stop.x - width * 0.02 }
        }

        return HILL_SHARES.map(function drawRing(share) {
          const ring = drawHillRing({
            center,
            radius: HILL_RADIUS,
            seed: index + 1,
            share,
          })

          return (
            <Path d={ring} key={`${step.id}-${share}`} opacity={1.15 - share} />
          )
        })
      })}
    </G>
  )
}

function isSummit(step: LessonStep | undefined): boolean {
  return step?.kind == 'test' || step?.kind == 'reward'
}

const HILL_RADIUS = 88
const HILL_SHARES = [0.3, 0.45, 0.6, 0.75, 0.9, 1.05]

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    overflow: 'hidden',
  },
  drawing: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  mirrored: {
    transform: [{ scaleX: -1 }],
  },
})

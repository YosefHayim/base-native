import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Circle, G } from 'react-native-svg'

import { useDesign } from '../design/design-provider'
import type { ReadSection } from './scroll-progress-rules'
import {
  type ScrollProgressTrack,
  useReadingNow,
} from './scroll-progress-track'

interface ScrollProgressRingProps {
  track: ScrollProgressTrack
}

const WHOLE_PAGE: readonly ReadSection[] = [
  { id: 'whole', title: '', from: 0, to: 1 },
]

export function ScrollProgressRing({ track }: ScrollProgressRingProps) {
  const design = useDesign()
  const { sections } = useReadingNow(track)
  const readShare = useReadShare(track)
  let shownSections = WHOLE_PAGE
  let gap = 0

  if (sections.length > 1) {
    shownSections = sections
    gap = GAP
  }

  return (
    <View aria-hidden style={styles.ring}>
      <Svg height={SIDE} width={SIDE}>
        {/* The first word is at the top, not at the side. */}
        <G transform={`rotate(-90 ${SIDE / 2} ${SIDE / 2})`}>
          {shownSections.map(function showArc({ id, from, to }) {
            const start = from * AROUND + gap / 2
            const length = Math.max(0, (to - from) * AROUND - gap)
            const read = Math.min(
              1,
              Math.max(0, (readShare - from) / (to - from)),
            )

            return (
              <G key={id}>
                <Arc color={design.border} length={length} start={start} />
                {read > 0 && (
                  <Arc
                    color={design.primaryInk}
                    length={length * read}
                    start={start}
                  />
                )}
              </G>
            )
          })}
        </G>
      </Svg>
    </View>
  )
}

interface ArcProps {
  color: string
  // In points along the ring.
  start: number
  length: number
}

function Arc({ color, start, length }: ArcProps) {
  return (
    <Circle
      cx={SIDE / 2}
      cy={SIDE / 2}
      fill="none"
      r={RADIUS}
      stroke={color}
      strokeDasharray={[length, AROUND - length]}
      strokeDashoffset={-start}
      strokeWidth={THICKNESS}
    />
  )
}

// A ring this small changes in steps nobody sees, so it draws only those.
function useReadShare(track: ScrollProgressTrack) {
  const [step, setStep] = useState(0)

  useEffect(
    function followShare() {
      function showShare({ value }: { value: number }) {
        setStep(Math.round(value * STEPS))
      }

      const listener = track.share.addListener(showShare)

      track.share.stopAnimation(function showFirstShare(value) {
        showShare({ value })
      })

      return function stopFollowing() {
        track.share.removeListener(listener)
      }
    },
    [track],
  )

  return step / STEPS
}

const SIDE = 40
const THICKNESS = 3
const RADIUS = (SIDE - THICKNESS) / 2
const AROUND = 2 * Math.PI * RADIUS
const GAP = 3
const STEPS = 240

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    width: SIDE,
    height: SIDE,
  },
})

import { Circle } from 'react-native-svg'

import type { IntervalTimerArcProps } from './interval-timer-arc'

// The browser moves the line by itself, so the page is drawn once a second and
// not sixty times.
export function IntervalTimerArc({
  middle,
  radius,
  lineWidth,
  color,
  share,
  milliseconds,
}: IntervalTimerArcProps) {
  const length = 2 * Math.PI * radius
  // The types of the drawing library leave out the styles of a browser.
  const movement = {
    style: {
      transitionProperty: 'stroke-dashoffset',
      transitionDuration: `${Math.round(milliseconds)}ms`,
      transitionTimingFunction: 'linear',
    },
  }

  return (
    <Circle
      cx={middle}
      cy={middle}
      fill="none"
      r={radius}
      stroke={color}
      strokeDasharray={[length, length]}
      strokeDashoffset={length * (1 - share)}
      strokeLinecap="round"
      strokeWidth={lineWidth}
      {...movement}
    />
  )
}

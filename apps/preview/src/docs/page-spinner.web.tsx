import { readSpinnerSide } from 'base-native/spinner'
import { theme } from 'base-native/theme'
import { createElement } from 'react'
import Svg, { Circle } from 'react-native-svg'

const side = readSpinnerSide('lg')
const middle = side / 2
const lineWidth = 2
const radius = middle - lineWidth / 2
const wayAround = 2 * Math.PI * radius
const shownArc = `${wayAround / 4} ${wayAround}`

// The kit's spinner draws every frame with React, which stops building the next
// page for each of them: the page with all components did not arrive within six
// seconds. The browser turns this one by itself. The turn is in docs-colors.ts.
export function PageSpinner() {
  return createElement(
    'div',
    { id: 'docs-page-spinner', style: { width: side, height: side } },
    <Svg height={side} width={side}>
      <Circle
        cx={middle}
        cy={middle}
        fill="none"
        r={radius}
        stroke={theme.border}
        strokeWidth={lineWidth}
      />

      <Circle
        cx={middle}
        cy={middle}
        fill="none"
        r={radius}
        stroke={theme.foreground}
        strokeDasharray={shownArc}
        strokeLinecap="round"
        strokeWidth={lineWidth}
      />
    </Svg>,
  )
}

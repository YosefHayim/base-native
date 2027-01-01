import type { ReactNode } from 'react'
import Svg, { Circle, G, Path, Rect } from 'react-native-svg'
import { design } from 'touchmade/design'

import { docsColors } from '@/docs/theme/docs-colors'

interface GroupSignProps {
  groupId: string
  size?: number
}

// One small drawing for each group of components: grey lines for what holds
// it, and green for the part the group is about.
export function GroupSign({ groupId, size = 22 }: GroupSignProps) {
  return (
    <Svg
      aria-hidden
      fill="none"
      height={size}
      stroke={design.foreground}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
      width={size}
    >
      {drawings[groupId]}
    </Svg>
  )
}

const soft = docsColors.accentSoft
const strong = docsColors.accent

const drawings: Readonly<Record<string, ReactNode>> = {
  start: (
    <G>
      <Path d="M3.500 10.500 12 3.500l8.500 7V18a2.500 2.500 0 0 1-2.500 2.500H6A2.500 2.500 0 0 1 3.500 18z" />
      <Path
        d="M9.500 20.500V15a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v5.500"
        fill={soft}
        stroke={strong}
      />
    </G>
  ),
  screens: (
    <G>
      <Rect
        fill={soft}
        height="7"
        rx="1.500"
        stroke="none"
        width="7"
        x="8.500"
        y="6"
      />
      <Rect height="19" rx="3.500" width="12" x="6" y="2.500" />
      <Path d="M9 16h6M9 18.500h3.500" stroke={strong} />
    </G>
  ),
  actions: (
    <G>
      <Rect
        fill={soft}
        height="9"
        rx="4.500"
        stroke={strong}
        width="19"
        x="2.500"
        y="4.500"
      />
      <Path
        d="M12.500 11.500l1.800 8 1.900-2.900 3.300-.7z"
        fill={design.background}
      />
    </G>
  ),
  forms: (
    <G>
      <Rect height="7" rx="2.500" width="19" x="2.500" y="3.500" />
      <Path d="M6 5.700v2.600" stroke={strong} />
      <Rect
        fill={soft}
        height="7"
        rx="2.500"
        stroke={strong}
        width="7"
        x="2.500"
        y="13.500"
      />
      <Path d="M4.600 17l1.100 1.100 1.900-2.200" stroke={strong} />
      <Path d="M13 17h8" />
    </G>
  ),
  navigation: (
    <G>
      <Path d="M3 9.500V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v3.500" />
      <Rect
        fill={soft}
        height="7"
        rx="3.500"
        stroke={strong}
        width="19"
        x="2.500"
        y="13.500"
      />
      <Path d="M7 17h.01M17 17h.01" />
      <Path d="M11 17h2" stroke={strong} />
    </G>
  ),
  overlays: (
    <G>
      <Path d="M8 16H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v1.500" />
      <Rect
        fill={soft}
        height="10"
        rx="3"
        stroke={strong}
        width="12"
        x="9"
        y="11"
      />
    </G>
  ),
  feedback: (
    <G>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 3a9 9 0 0 1 8.500 12" stroke={strong} strokeWidth="2.500" />
      <Path d="M8.500 12.200l2.400 2.400 4.600-5" />
    </G>
  ),
  play: (
    <G>
      <Path d="M4.500 5h15a2 2 0 0 1 2 2v2.300a2.700 2.700 0 0 0 0 5.400V17a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-2.300a2.700 2.700 0 0 0 0-5.400V7a2 2 0 0 1 2-2z" />
      <Path
        d="M12 8.300l1.100 2.400 2.600.3-1.900 1.800.5 2.600-2.300-1.300-2.300 1.300.5-2.600-1.900-1.800 2.600-.3z"
        fill={soft}
        stroke={strong}
      />
    </G>
  ),
  motion: (
    <G>
      <Circle cx="15.500" cy="12" fill={soft} r="5.500" stroke={strong} />
      <Path d="M7.500 7.500H4M6 12H2.500M7.500 16.500H4" />
    </G>
  ),
  data: (
    <G>
      <Path d="M3 21h18" />
      <Rect height="6.500" rx="1.500" width="4" x="4" y="11" />
      <Rect
        fill={soft}
        height="14"
        rx="1.500"
        stroke={strong}
        width="4"
        x="10"
        y="3.500"
      />
      <Rect height="9.500" rx="1.500" width="4" x="16" y="8" />
    </G>
  ),
  layout: (
    <G>
      <Rect
        fill={soft}
        height="18"
        rx="2.500"
        stroke={strong}
        width="7.500"
        x="3"
        y="3"
      />
      <Rect height="7.500" rx="2.500" width="7.500" x="13.500" y="3" />
      <Rect height="7.500" rx="2.500" width="7.500" x="13.500" y="13.500" />
    </G>
  ),
  chat: (
    <G>
      <Path d="M5.500 3h9A2.500 2.500 0 0 1 17 5.500v4A2.500 2.500 0 0 1 14.500 12H8l-3.500 2.700V12A2 2 0 0 1 3 10V5.500A2.500 2.500 0 0 1 5.500 3z" />
      <Path
        d="M10.500 15.500v.5a2.500 2.500 0 0 0 2.500 2.500h3.500l3 2.500v-2.700a2 2 0 0 0 1.500-2v-4.800a2 2 0 0 0-1-1.700"
        stroke={strong}
      />
    </G>
  ),
  'icons-and-media': (
    <G>
      <Rect height="18" rx="4" width="18" x="3" y="3" />
      <Path
        d="M3.500 17l4.800-4.600a1.500 1.500 0 0 1 2.100 0L18.500 20.500"
        stroke={strong}
      />
      <Circle cx="15.800" cy="8.300" fill={soft} r="1.900" stroke={strong} />
    </G>
  ),
}

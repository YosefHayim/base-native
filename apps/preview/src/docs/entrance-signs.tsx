import type { EntrancePreset } from 'base-native/entrance'
import type { ReactNode } from 'react'
import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

const FAINT = 0.38

interface EntranceSignProps {
  preset: EntrancePreset
  color: string
  size: number
}

interface SignParts {
  landed: ReactNode
  // Where it comes from, drawn faint.
  start?: ReactNode
}

export function EntranceSign({ preset, color, size }: EntranceSignProps) {
  const { landed, start } = signs[preset]

  return (
    <Svg
      fill="none"
      height={size}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
      width={size}
    >
      <G opacity={FAINT}>{start}</G>
      {landed}
    </Svg>
  )
}

const signs: Readonly<Record<EntrancePreset, SignParts>> = {
  none: {
    landed: <Rect height={12} rx={2} width={12} x={6} y={6} />,
  },
  fade: {
    landed: (
      <>
        <Rect
          height={12}
          rx={2}
          strokeDasharray="2 2.6"
          width={12}
          x={6}
          y={6}
        />
        <Path d="M12 12h.01" strokeWidth={2.4} />
      </>
    ),
  },
  rise: {
    landed: <Rect height={10} rx={2} width={12} x={6} y={3.5} />,
    start: <Path d="M7 17.5h10M8.5 20.5h7" />,
  },
  drop: {
    landed: <Rect height={10} rx={2} width={12} x={6} y={10.5} />,
    start: <Path d="M8.5 3.5h7M7 6.5h10" />,
  },
  'slide-start': {
    landed: <Rect height={12} rx={2} width={10} x={10.5} y={6} />,
    start: <Path d="M3.5 8.5v7M6.5 7v10" />,
  },
  'slide-end': {
    landed: <Rect height={12} rx={2} width={10} x={3.5} y={6} />,
    start: <Path d="M17.5 7v10M20.5 8.5v7" />,
  },
  grow: {
    landed: <Rect height={16} rx={3} width={16} x={4} y={4} />,
    start: <Rect height={6} rx={1.5} width={6} x={9} y={9} />,
  },
  settle: {
    landed: <Rect height={10} rx={2} width={10} x={7} y={7} />,
    start: <Rect height={18} rx={4} width={18} x={3} y={3} />,
  },
  pop: {
    landed: <Rect height={10} rx={2.5} width={10} x={7} y={7} />,
    start: <Path d="M12 2.5v1.8M12 19.7v1.8M2.5 12h1.8M19.7 12h1.8" />,
  },
  stamp: {
    landed: (
      <>
        <Rect height={7} rx={2} width={12} x={6} y={11} />
        <Path d="M4 21h16" />
      </>
    ),
    start: <Path d="M9.5 3.5 12 7l2.5-3.5" />,
  },
  tilt: {
    landed: <Path d="M7.5 6h9l3 12h-15z" />,
    start: <Path d="M4 21h16" />,
  },
  turn: {
    landed: <Path d="M7 7.5 17 4.5v15L7 16.5z" />,
    start: <Path d="M3.5 5v14" />,
  },
  swing: {
    landed: (
      <>
        <Circle cx={12} cy={3.5} r={1} />
        <Path d="M12 4.5v3" />
        <Rect height={11} rx={2} width={11} x={6.5} y={7.5} />
      </>
    ),
    start: (
      <Path d="M3.5 17c.6 1.6 1.4 2.7 2.4 3.6M20.5 17c-.6 1.6-1.4 2.7-2.4 3.6" />
    ),
  },
  unfold: {
    landed: <Path d="M5 4h14M6 4v9l6 2 6-2V4" />,
    start: <Path d="M8 19.5l4 1.2 4-1.2" />,
  },
  bounce: {
    landed: (
      <>
        <Rect height={10} rx={2} width={10} x={10} y={9} />
        <Path d="M9 21.5h12" />
      </>
    ),
    start: <Path d="M4 7c2-4 5-4 6.5 0" />,
  },
  float: {
    landed: <Rect height={9} rx={2} width={12} x={6} y={3.5} />,
    start: (
      <Path d="M5 17c2.3-1.6 4.7 1.6 7 0s4.7 1.6 7 0M7 20.5c1.7-1.2 3.3 1.2 5 0s3.3 1.2 5 0" />
    ),
  },
}

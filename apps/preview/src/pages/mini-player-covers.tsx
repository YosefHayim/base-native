import { useId } from 'react'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

export type CoverArt = 'windows' | 'ferry' | 'umbrella' | 'lighthouse'

interface CoverProps {
  art: CoverArt
}

interface CoverDrawingProps {
  // Two covers on one page must not share their colors.
  id: string
}

export function Cover({ art }: CoverProps) {
  const id = useId()

  return (
    <Svg height="100%" viewBox="0 0 200 200" width="100%">
      <CoverDrawing art={art} id={id} />
    </Svg>
  )
}

function CoverDrawing({ art, id }: CoverProps & CoverDrawingProps) {
  switch (art) {
    case 'windows':
      return <WindowsCover id={id} />

    case 'ferry':
      return <FerryCover id={id} />

    case 'umbrella':
      return <UmbrellaCover id={id} />

    case 'lighthouse':
      return <LighthouseCover id={id} />
  }
}

// Exactly eleven lit windows, as the song says. The others are dark.
const litWindows = ['0-1', '1-3', '2-0', '2-2', '3-1', '3-3', '4-0', '4-2']
const lateWindows = ['5-3', '6-1', '1-0']
const windowRows = [0, 1, 2, 3, 4, 5, 6]
const windowColumns = [0, 1, 2, 3]

function pickWindowColor(place: string): string {
  if (litWindows.includes(place)) {
    return '#ffcf7a'
  }

  if (lateWindows.includes(place)) {
    return '#ff9d6b'
  }

  return '#2b2f5e'
}

function WindowsCover({ id }: CoverDrawingProps) {
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}sky`} x1="0" x2="0.4" y1="0" y2="1">
          <Stop offset="0" stopColor="#1b1e4a" />
          <Stop offset="0.6" stopColor="#4a3f86" />
          <Stop offset="1" stopColor="#c9708a" />
        </LinearGradient>
        <LinearGradient id={`${id}house`} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#14163a" />
          <Stop offset="1" stopColor="#1f2250" />
        </LinearGradient>
        <RadialGradient cx="0.5" cy="0.5" id={`${id}glow`} r="0.5">
          <Stop offset="0" stopColor="#fff1d6" stopOpacity="0.55" />
          <Stop offset="1" stopColor="#fff1d6" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect fill={`url(#${id}sky)`} height="200" width="200" />
      <Circle cx="150" cy="52" fill={`url(#${id}glow)`} r="58" />
      <Circle cx="150" cy="52" fill="#fdeccb" r="24" />
      <Path
        d="M0 158H34V132H58V164H142V120H176V146H200V200H0Z"
        fill="#2a2a62"
        opacity="0.75"
      />
      <Rect fill={`url(#${id}house)`} height="172" width="84" x="48" y="28" />
      <Path d="M62 28V14H70V28ZM112 28V8H113.5V28Z" fill="#14163a" />
      {windowRows.map(function drawFloor(row) {
        return (
          <G key={row}>
            {windowColumns.map(function drawWindow(column) {
              return (
                <Rect
                  fill={pickWindowColor(`${row}-${column}`)}
                  height="14"
                  key={column}
                  rx="1"
                  width="10"
                  x={58 + column * 18}
                  y={40 + row * 22}
                />
              )
            })}
          </G>
        )
      })}
    </G>
  )
}

const waterLights = [
  { top: 126, width: 86 },
  { top: 134, width: 70 },
  { top: 143, width: 78 },
  { top: 153, width: 52 },
  { top: 164, width: 60 },
  { top: 176, width: 34 },
]

function FerryCover({ id }: CoverDrawingProps) {
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}sky`} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#0f3d4a" />
          <Stop offset="0.55" stopColor="#3f8d8c" />
          <Stop offset="1" stopColor="#f3c892" />
        </LinearGradient>
        <LinearGradient id={`${id}water`} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#1f6469" />
          <Stop offset="1" stopColor="#0a2b36" />
        </LinearGradient>
        <LinearGradient id={`${id}sun`} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#ffe3ab" />
          <Stop offset="1" stopColor="#ff9f68" />
        </LinearGradient>
      </Defs>
      <Rect fill={`url(#${id}sky)`} height="120" width="200" />
      <Circle cx="112" cy="108" fill={`url(#${id}sun)`} r="50" />
      <Rect fill={`url(#${id}water)`} height="82" width="200" x="0" y="118" />
      {waterLights.map(function drawLight(light) {
        return (
          <Rect
            fill="#ffc28a"
            height="2.6"
            key={light.top}
            opacity="0.75"
            rx="1.3"
            width={light.width}
            x={112 - light.width / 2}
            y={light.top}
          />
        )
      })}
      <Path
        d="M38 110H102L96 122H46ZM52 110V101H90V110ZM62 101V94H80V101ZM68 94V84H73V94Z"
        fill="#0b2a33"
      />
      <Path
        d="M56 104H60V107H56ZM64 104H68V107H64ZM72 104H76V107H72ZM80 104H84V107H80Z"
        fill="#ffe3ab"
      />
    </G>
  )
}

const umbrellaTurns = [0, 45, 90, 135, 180, 225, 270, 315]
const rainRings = [
  { across: 28, down: 40, reach: 13 },
  { across: 176, down: 30, reach: 9 },
  { across: 24, down: 168, reach: 9 },
  { across: 172, down: 172, reach: 15 },
  { across: 100, down: 14, reach: 6 },
]

function pickPanelColor(turn: number): string {
  if (turn % 90 == 0) {
    return '#e4573d'
  }

  return '#f07a55'
}

function UmbrellaCover({ id }: CoverDrawingProps) {
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}street`} x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor="#c8d3da" />
          <Stop offset="1" stopColor="#8b9ca8" />
        </LinearGradient>
        <RadialGradient cx="0.36" cy="0.3" id={`${id}light`} r="0.8">
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.38" />
          <Stop offset="0.6" stopColor="#ffffff" stopOpacity="0" />
          <Stop offset="1" stopColor="#5a1408" stopOpacity="0.35" />
        </RadialGradient>
      </Defs>
      <Rect fill={`url(#${id}street)`} height="200" width="200" />
      {rainRings.map(function drawRing(ring) {
        return (
          <G key={ring.across}>
            <Ellipse
              cx={ring.across}
              cy={ring.down}
              fill="none"
              rx={ring.reach}
              ry={ring.reach}
              stroke="#ffffff"
              strokeOpacity="0.55"
              strokeWidth="1.4"
            />
            <Circle
              cx={ring.across}
              cy={ring.down}
              fill="none"
              r={ring.reach / 2}
              stroke="#ffffff"
              strokeOpacity="0.4"
              strokeWidth="1"
            />
          </G>
        )
      })}
      <Circle cx="110" cy="114" fill="#4c5c68" opacity="0.35" r="70" />
      <G transform="rotate(14 100 102)">
        {umbrellaTurns.map(function drawPanel(turn) {
          return (
            <Path
              d="M100 102L73 36.5Q100 44 127 36.5Z"
              fill={pickPanelColor(turn)}
              key={turn}
              transform={`rotate(${turn} 100 102)`}
            />
          )
        })}
        {umbrellaTurns.map(function drawRib(turn) {
          return (
            <Path
              d="M100 102L73 36.5"
              key={turn}
              stroke="#a93422"
              strokeWidth="1.2"
              transform={`rotate(${turn} 100 102)`}
            />
          )
        })}
      </G>
      <Circle cx="100" cy="102" fill={`url(#${id}light)`} r="68" />
      <Circle cx="100" cy="102" fill="#ffe9dc" r="4" />
    </G>
  )
}

function LighthouseCover({ id }: CoverDrawingProps) {
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}sky`} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#12243f" />
          <Stop offset="1" stopColor="#3f6a86" />
        </LinearGradient>
        <LinearGradient id={`${id}beam`} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#ffe9a8" stopOpacity="0.9" />
          <Stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </LinearGradient>
        <LinearGradient id={`${id}tower`} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#fbf5ea" />
          <Stop offset="1" stopColor="#b9c3cc" />
        </LinearGradient>
      </Defs>
      <Rect fill={`url(#${id}sky)`} height="200" width="200" />
      <Path d="M70 58L200 14V96Z" fill={`url(#${id}beam)`} />
      <Path d="M58 72H82L90 172H50Z" fill={`url(#${id}tower)`} />
      <Path
        d="M56 92H84L85.8 114H54.2ZM52.6 134H87.4L89 156H51Z"
        fill="#d8553f"
      />
      <Rect fill="#0d1a2e" height="5" rx="1" width="34" x="53" y="68" />
      <Rect fill="#ffe9a8" height="17" width="18" x="61" y="51" />
      <Path d="M57 52L70 38L83 52Z" fill="#d8553f" />
      <Path d="M0 176Q30 160 62 168T130 172T200 160V200H0Z" fill="#0d1a2e" />
      <Path
        d="M96 186H128M140 178H176M20 188H48"
        stroke="#7fa3b8"
        strokeLinecap="round"
        strokeOpacity="0.6"
        strokeWidth="1.6"
      />
    </G>
  )
}

import type { ReactNode } from 'react'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg'

export const PHOTO_SCENES = [
  'peaks',
  'lake',
  'pines',
  'meadow',
  'road',
  'hut',
  'boat',
  'stars',
  'flower',
  'coffee',
  'walker',
  'valley',
] as const

export type PhotoScene = (typeof PHOTO_SCENES)[number]

export const PHOTO_LIGHTS = [
  'morning',
  'noon',
  'golden',
  'dusk',
  'mist',
  'night',
] as const

export type PhotoLight = (typeof PHOTO_LIGHTS)[number]

interface Palette {
  skyTop: string
  skyBottom: string
  sun: string
  far: string
  middle: string
  near: string
  bright: string
}

interface ScenePictureProps {
  scene: PhotoScene
  light: PhotoLight
  mirrored: boolean
}

interface SceneProps {
  colors: Palette
}

// Colors of a place at one time of day, the same in light and in dark.
const PALETTES: Record<PhotoLight, Palette> = {
  morning: {
    skyTop: '#8fb7d6',
    skyBottom: '#fbe3cf',
    sun: '#fff4dc',
    far: '#a9b4c8',
    middle: '#6f86a0',
    near: '#3a5567',
    bright: '#f7efe6',
  },
  noon: {
    skyTop: '#3f86c4',
    skyBottom: '#c9e4f2',
    sun: '#ffffff',
    far: '#8fb0c0',
    middle: '#5c8f6b',
    near: '#2f6145',
    bright: '#ffffff',
  },
  golden: {
    skyTop: '#e79a5b',
    skyBottom: '#fde4ae',
    sun: '#fff6d8',
    far: '#c98f72',
    middle: '#97614f',
    near: '#51343a',
    bright: '#ffe9c4',
  },
  dusk: {
    skyTop: '#3c3f6e',
    skyBottom: '#e79a8f',
    sun: '#ffd8b0',
    far: '#84688c',
    middle: '#574a74',
    near: '#2a2748',
    bright: '#f6cdbd',
  },
  mist: {
    skyTop: '#c3cdcd',
    skyBottom: '#eef0ea',
    sun: '#ffffff',
    far: '#b3c0bd',
    middle: '#84978f',
    near: '#4d625b',
    bright: '#f8f8f3',
  },
  night: {
    skyTop: '#0d1530',
    skyBottom: '#33487a',
    sun: '#f3f0dc',
    far: '#2c3b63',
    middle: '#1c2747',
    near: '#0d142a',
    bright: '#cdd8f2',
  },
}

export function ScenePicture({ scene, light, mirrored }: ScenePictureProps) {
  const colors = PALETTES[light]
  const skyId = `grid-sky-${light}`
  const nearId = `grid-near-${light}`

  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 100 100"
      width="100%"
    >
      <Defs>
        <LinearGradient id={skyId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={colors.skyTop} />
          <Stop offset="0.75" stopColor={colors.skyBottom} />
        </LinearGradient>
        <LinearGradient id={nearId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={colors.middle} />
          <Stop offset="1" stopColor={colors.near} />
        </LinearGradient>
      </Defs>

      <Rect fill={`url(#${skyId})`} height={100} width={100} />
      <G transform={pickTransform(mirrored)}>{drawScene(scene, colors)}</G>
    </Svg>
  )
}

function pickTransform(isMirrored: boolean) {
  if (isMirrored) {
    return 'matrix(-1 0 0 1 100 0)'
  }

  return 'matrix(1 0 0 1 0 0)'
}

function drawScene(scene: PhotoScene, colors: Palette): ReactNode {
  switch (scene) {
    case 'peaks':
      return <Peaks colors={colors} />

    case 'lake':
      return <Lake colors={colors} />

    case 'pines':
      return <Pines colors={colors} />

    case 'meadow':
      return <Meadow colors={colors} />

    case 'road':
      return <Road colors={colors} />

    case 'hut':
      return <Hut colors={colors} />

    case 'boat':
      return <Boat colors={colors} />

    case 'stars':
      return <Stars colors={colors} />

    case 'flower':
      return <Flower colors={colors} />

    case 'coffee':
      return <Coffee colors={colors} />

    case 'walker':
      return <Walker colors={colors} />

    case 'valley':
      return <Valley colors={colors} />
  }
}

function Peaks({ colors }: SceneProps) {
  return (
    <>
      <Circle cx={72} cy={26} fill={colors.sun} opacity={0.9} r={6} />
      <Path
        d="M0 66L16 48 28 58 46 34 62 56 78 44 100 64V100H0z"
        fill={colors.far}
      />
      <Path
        d="M8 100L30 52 38 36 44 26 52 42 58 50 82 100z"
        fill={colors.middle}
      />
      <Path d="M44 26L52 42 58 50 82 100H54L50 72 46 54z" fill={colors.near} />
      <Path
        d="M30 52L38 36 44 26 52 42 48 46 45 41 41 50 37 45z"
        fill={colors.bright}
      />
      <Path d="M0 84Q22 74 46 86T100 80V100H0z" fill={colors.near} />
    </>
  )
}

function Lake({ colors }: SceneProps) {
  return (
    <>
      <Path
        d="M0 50L20 28 34 42 54 18 74 44 86 34 100 48V56H0z"
        fill={colors.far}
      />
      <Path d="M54 18L64 31 58 36 54 30 48 38 44 30z" fill={colors.bright} />
      <Path d="M0 50Q30 44 56 51T100 48V57H0z" fill={colors.near} />
      <Rect fill={colors.skyBottom} height={44} width={100} y={56} />
      <Path
        d="M0 57H100V60L78 66 54 88 30 66 14 70 0 62z"
        fill={colors.far}
        opacity={0.55}
      />
      <Path
        d="M8 68h26M56 74h30M22 82h22M60 88h26M10 92h18"
        stroke={colors.bright}
        strokeLinecap="round"
        strokeWidth={1}
      />
    </>
  )
}

function Pines({ colors }: SceneProps) {
  return (
    <>
      <Path d="M0 62Q30 48 60 58T100 52V100H0z" fill={colors.far} />
      <G fill={colors.middle}>
        <Path d="M12 80L22 38 32 80zM40 84L49 46 58 84zM70 80L80 34 90 80z" />
      </G>
      <G fill={colors.near}>
        <Path d="M-6 100L8 40 22 100zM26 100L38 52 50 100zM54 100L68 44 82 100zM80 100L94 56 108 100z" />
      </G>
      <Path
        d="M0 66Q50 58 100 68V74Q50 64 0 73z"
        fill={colors.bright}
        opacity={0.35}
      />
    </>
  )
}

function Meadow({ colors }: SceneProps) {
  return (
    <>
      <Circle cx={24} cy={22} fill={colors.sun} opacity={0.85} r={8} />
      <Path d="M0 52L22 34 40 48 64 28 100 54V70H0z" fill={colors.far} />
      <Path d="M0 60Q34 46 62 58T100 54V100H0z" fill={colors.middle} />
      <Path d="M0 78Q40 64 100 82V100H0z" fill={colors.near} />
      <G fill={colors.bright}>
        <Circle cx={12} cy={86} r={2} />
        <Circle cx={28} cy={92} r={2.6} />
        <Circle cx={40} cy={82} r={1.6} />
        <Circle cx={56} cy={90} r={2.4} />
        <Circle cx={72} cy={86} r={1.8} />
        <Circle cx={88} cy={93} r={2.6} />
        <Circle cx={64} cy={78} r={1.2} />
      </G>
    </>
  )
}

function Road({ colors }: SceneProps) {
  return (
    <>
      <Path d="M0 46L26 26 46 42 70 22 100 44V60H0z" fill={colors.far} />
      <Path d="M0 50Q50 38 100 52V100H0z" fill={colors.middle} />
      <Path
        d="M20 100C24 82 78 82 70 68 64 58 40 60 48 50H51C46 59 74 56 82 68 92 84 52 84 58 100z"
        fill={colors.near}
      />
      <Path
        d="M40 100C42 86 82 84 76 69"
        fill="none"
        stroke={colors.bright}
        strokeDasharray="4 4"
        strokeWidth={0.9}
      />
    </>
  )
}

function Hut({ colors }: SceneProps) {
  return (
    <>
      <Path d="M0 54L30 22 52 46 72 30 100 52V72H0z" fill={colors.far} />
      <Path d="M0 74Q46 62 100 76V100H0z" fill={colors.near} />
      <Path d="M32 56H68V80H32z" fill={colors.middle} />
      <Path d="M26 58L50 38 74 58 70 61 50 44 30 61z" fill={colors.near} />
      <Path d="M56 40V34H61V45z" fill={colors.near} />
      <Path d="M38 63h9v8h-9zM54 63h8v17h-8z" fill="#ffd98a" />
    </>
  )
}

function Boat({ colors }: SceneProps) {
  return (
    <>
      <Rect fill={colors.middle} height={100} width={100} />
      <Path d="M0 0H100V34Q50 46 0 30z" fill={colors.far} opacity={0.6} />
      <Path
        d="M6 22h22M52 16h30M16 82h26M62 88h28M70 34h18M4 58h14"
        stroke={colors.bright}
        strokeLinecap="round"
        strokeOpacity={0.6}
        strokeWidth={1.1}
      />
      <G transform="rotate(-28 50 54)">
        <Ellipse
          cx={52}
          cy={58}
          fill={colors.near}
          opacity={0.6}
          rx={12}
          ry={29}
        />
        <Path
          d="M50 22C62 36 62 72 57 82H43C38 72 38 36 50 22z"
          fill="#a4643f"
        />
        <Path
          d="M50 29C58 40 58 70 54 78H46C42 70 42 40 50 29z"
          fill="#d59a6b"
        />
        <Path d="M42 50H58V54H42zM43 64H57V68H43z" fill="#8a5233" />
      </G>
    </>
  )
}

function Stars({ colors }: SceneProps) {
  return (
    <>
      <Path
        d="M-10 60Q40 34 110 4V26Q50 52 -10 80z"
        fill={colors.bright}
        opacity={0.13}
      />
      <G fill={colors.bright}>
        <Circle cx={14} cy={18} r={0.9} />
        <Circle cx={28} cy={36} r={0.7} />
        <Circle cx={36} cy={12} r={1.2} />
        <Circle cx={48} cy={28} r={0.7} />
        <Circle cx={58} cy={10} r={0.8} />
        <Circle cx={66} cy={34} r={1.1} />
        <Circle cx={80} cy={18} r={0.8} />
        <Circle cx={90} cy={42} r={0.9} />
        <Circle cx={8} cy={48} r={0.7} />
        <Circle cx={76} cy={52} r={0.6} />
        <Circle cx={42} cy={46} r={0.8} />
      </G>
      <Path
        d="M0 82L18 62 30 72 48 54 66 74 82 60 100 78V100H0z"
        fill={colors.middle}
      />
      <Path d="M0 92Q50 78 100 90V100H0z" fill={colors.near} />
    </>
  )
}

function Flower({ colors }: SceneProps) {
  return (
    <>
      <Rect fill={colors.near} height={100} width={100} />
      <Circle cx={18} cy={22} fill={colors.middle} opacity={0.7} r={20} />
      <Circle cx={86} cy={74} fill={colors.middle} opacity={0.6} r={26} />
      <Path
        d="M52 56Q50 80 40 104"
        fill="none"
        stroke={colors.far}
        strokeWidth={3}
      />
      <G fill={colors.skyBottom}>
        <Ellipse cx={52} cy={26} rx={10} ry={18} />
        <Ellipse cx={52} cy={26} rx={10} ry={18} transform="rotate(72 52 46)" />
        <Ellipse
          cx={52}
          cy={26}
          rx={10}
          ry={18}
          transform="rotate(144 52 46)"
        />
        <Ellipse
          cx={52}
          cy={26}
          rx={10}
          ry={18}
          transform="rotate(216 52 46)"
        />
        <Ellipse
          cx={52}
          cy={26}
          rx={10}
          ry={18}
          transform="rotate(288 52 46)"
        />
      </G>
      <Circle cx={52} cy={46} fill="#e8b04a" r={8} />
      <Circle cx={50} cy={44} fill="#f6d284" r={3.4} />
    </>
  )
}

function Coffee({ colors }: SceneProps) {
  return (
    <>
      <Rect fill={colors.skyBottom} height={100} width={100} />
      <Path d="M0 0H100V20L0 46z" fill={colors.far} opacity={0.35} />
      <Ellipse
        cx={51}
        cy={57}
        fill={colors.near}
        opacity={0.22}
        rx={35}
        ry={34}
      />
      <Circle cx={48} cy={52} fill="#ffffff" r={33} />
      <Circle cx={48} cy={52} fill="#e9e4dc" r={27} />
      <Path d="M66 44q16-3 14 8t-16 8z" fill="#f7f4ee" />
      <Circle cx={48} cy={52} fill="#fbf9f5" r={20} />
      <Circle cx={48} cy={52} fill="#6d4128" r={17} />
      <Path
        d="M48 63C38 56 37 46 43 44Q47 43 48 48 49 43 53 44C59 46 58 56 48 63z"
        fill="#ecd3b2"
      />
    </>
  )
}

function Walker({ colors }: SceneProps) {
  return (
    <>
      <Circle cx={56} cy={42} fill={colors.sun} opacity={0.92} r={19} />
      <Path d="M0 60L24 48 48 62 74 46 100 58V100H0z" fill={colors.far} />
      <Path d="M0 88Q30 72 58 73T100 60V100H0z" fill={colors.near} />
      <G fill={colors.near}>
        <Circle cx={56} cy={43} r={3.6} />
        <Path d="M52 48Q57 45 60 49L61 60 64 74H60.500L56.500 63 53 74H49.500L52 60z" />
        <Rect height={11} rx={2.4} width={6} x={47.5} y={48} />
        <Path d="M60 51l7 6-1 1.600-7-4zM66 55h1.200V76H66z" />
      </G>
    </>
  )
}

function Valley({ colors }: SceneProps) {
  return (
    <>
      <Circle cx={50} cy={36} fill={colors.sun} opacity={0.9} r={7} />
      <Path d="M0 40L18 30 50 60 80 26 100 38V100H0z" fill={colors.far} />
      <Path d="M0 46L20 44 52 78 78 46 100 44V100H0z" fill={colors.middle} />
      <Path d="M0 62L22 66 48 92 74 66 100 60V100H0z" fill={colors.near} />
      <Path
        d="M50 60Q47 70 52 78T47 92L49 100H53Q50 94 55 84T51 60z"
        fill={colors.bright}
        opacity={0.85}
      />
    </>
  )
}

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

// Stand in for the photos of the shop, one for every glaze and cloth. They keep
// their own colors in light and dark, as photos do.
interface ShopPhotoProps {
  wall: string
  table: string
  children: ReactNode
}

// The light falls in from the left on everything.
const SIDE_LIGHT = 'url(#shop-side-light)'
const WALL_LIGHT = 'url(#shop-wall-light)'

// The room goes on at both sides, so a wide photo shows more of it and still
// the whole thing.
const room = { x: -42, width: 168 }

function ShopPhoto({ wall, table, children }: ShopPhotoProps) {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      viewBox="0 0 84 84"
      width="100%"
    >
      <Defs>
        <LinearGradient id="shop-side-light" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.1" />
          <Stop offset="0.25" stopColor="#ffffff" stopOpacity="0.22" />
          <Stop offset="0.55" stopColor="#000000" stopOpacity="0.02" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0.3" />
        </LinearGradient>
        <LinearGradient id="shop-wall-light" x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0.06" />
        </LinearGradient>
      </Defs>

      <Rect {...room} fill={wall} height={84} />
      <Rect {...room} fill={table} height={26} y={58} />
      <Rect {...room} fill={WALL_LIGHT} height={84} />
      {children}
    </Svg>
  )
}

const SPECKLES = [
  { left: 22, top: 49 },
  { left: 26, top: 54 },
  { left: 31, top: 50 },
  { left: 33, top: 60 },
  { left: 38, top: 54 },
  { left: 42, top: 63 },
  { left: 45, top: 56 },
  { left: 49, top: 50 },
  { left: 53, top: 58 },
  { left: 57, top: 51 },
  { left: 61, top: 48 },
]

const BOWL = 'M15 41c1 16 11 27 27 27s26-11 27-27Z'

function BowlPhoto() {
  return (
    <ShopPhoto table="#cdbba4" wall="#e6dccd">
      <Ellipse cx={45} cy={68.5} fill="#8b765c" opacity={0.45} rx={25} ry={4} />
      <Path d={BOWL} fill="#efe6d6" />
      <Path d={BOWL} fill={SIDE_LIGHT} />
      <Ellipse cx={42} cy={41} fill="#fdf9f1" rx={27} ry={7} />
      <Ellipse cx={42} cy={41.8} fill="#8c6a4e" rx={24.5} ry={5.4} />
      <Path
        d="M19 43.500c5-3.500 41-4.500 46 0-7 5-39 5-46 0Z"
        fill="#a5805f"
      />
      {SPECKLES.map(function showSpeckle({ left, top }) {
        return <Circle key={left} cx={left} cy={top} fill="#6d5038" r={0.7} />
      })}
    </ShopPhoto>
  )
}

const APRON = 'M31 17h22l3 16c5 1 9 4 10 7l-3 36H21l-3-36c1-3 5-6 10-7Z'
const POCKET = 'M30 46h24v15c0 3-2 5-5 5H35c-3 0-5-2-5-5Z'

interface ColoredPhotoProps {
  color: string
}

function ApronPhoto({ color }: ColoredPhotoProps) {
  return (
    <ShopPhoto table="#c4bfb2" wall="#dcd9cf">
      <Path
        d="M32 18c0-10 20-10 20 0"
        fill="none"
        stroke={color}
        strokeWidth={2.4}
      />
      <Path d="M20 78l-3-36c1-3 5-5 10-6l6 42Z" fill="#000000" opacity={0.06} />
      <Path d={APRON} fill={color} />
      <Path d={APRON} fill={SIDE_LIGHT} />
      <Path
        d="M27 40c1 12 0 24-1 36M58 40c-1 12 0 24 1 36"
        fill="none"
        opacity={0.12}
        stroke="#000000"
        strokeWidth={1.2}
      />
      <Path d={POCKET} fill="#000000" opacity={0.1} />
      <Path
        d="M30 49.500h24M42 46.500v19"
        opacity={0.5}
        stroke="#ffffff"
        strokeDasharray="1.6 1.4"
        strokeWidth={0.6}
      />
    </ShopPhoto>
  )
}

const CUP = 'M24 36h32c0 15-4 26-16 26S24 51 24 36Z'

function CupPhoto({ color }: ColoredPhotoProps) {
  return (
    <ShopPhoto table="#9aa6a1" wall="#c2ccc8">
      <Ellipse cx={43} cy={66} fill="#4f5c57" opacity={0.45} rx={27} ry={4} />
      <Ellipse cx={40} cy={63.4} fill={color} rx={25} ry={5} />
      <Ellipse cx={40} cy={63.4} fill={SIDE_LIGHT} rx={25} ry={5} />
      <Ellipse cx={40} cy={62} fill="#000000" opacity={0.18} rx={12} ry={2} />
      <Path
        d="M55 42c12-3 13 13-2 13"
        fill="none"
        stroke={color}
        strokeWidth={4}
      />
      <Path
        d="M55 42c12-3 13 13-2 13"
        fill="none"
        opacity={0.2}
        stroke="#000000"
        strokeWidth={4}
      />
      <Path d={CUP} fill={color} />
      <Path d={CUP} fill={SIDE_LIGHT} />
      <Ellipse cx={40} cy={36} fill={color} rx={16} ry={4} />
      <Ellipse cx={40} cy={36} fill="#ffffff" opacity={0.3} rx={16} ry={4} />
      <Ellipse cx={40} cy={36.5} fill="#3b2a20" rx={13.8} ry={2.9} />
      <Ellipse cx={37} cy={36.8} fill="#7a5638" rx={7} ry={1.3} />
    </ShopPhoto>
  )
}

const VASE =
  'M38 23h9c0 8 1 11 6 17 8 10 5 25-1 34H33c-7-9-9-24-1-34 5-6 6-9 6-17Z'

function VasePhoto({ color }: ColoredPhotoProps) {
  return (
    <ShopPhoto table="#c39c86" wall="#e2c8b7">
      <Path
        d="M43 24C41 14 45 8 52 5M42 24c-1-9-6-14-13-15M42.500 24c0-6 0-12-1-19"
        fill="none"
        stroke="#6c7350"
        strokeWidth={1.4}
      />
      <G fill="#7f8860">
        <Ellipse cx={53} cy={6} rx={5} ry={2.6} />
        <Ellipse cx={47} cy={13} rx={4} ry={2.2} />
        <Ellipse cx={29} cy={9} rx={5} ry={2.6} />
        <Ellipse cx={36} cy={14} rx={4} ry={2.2} />
        <Ellipse cx={41} cy={6} rx={2.4} ry={4} />
      </G>
      <Ellipse cx={46} cy={74} fill="#7a5744" opacity={0.45} rx={19} ry={3.5} />
      <Path d={VASE} fill={color} />
      <Path d={VASE} fill={SIDE_LIGHT} />
      <Ellipse cx={42.5} cy={23} fill="#000000" opacity={0.35} rx={4} ry={1} />
    </ShopPhoto>
  )
}

function PlatePhoto() {
  return (
    <ShopPhoto table="#aeb7a4" wall="#aeb7a4">
      <Circle cx={44} cy={45} fill="#59624f" opacity={0.35} r={31} />
      <Circle cx={42} cy={42} fill="#f3ead9" r={31} />
      <Circle cx={42} cy={42} fill={SIDE_LIGHT} opacity={0.5} r={31} />
      <Circle
        cx={42}
        cy={42}
        fill="none"
        r={30}
        stroke="#9b7551"
        strokeWidth={1.4}
      />
      <Circle cx={42} cy={42} fill="#faf4e8" r={22} />
      <Path
        d="M30 34c6-7 20-7 25 0 2 4 0 7-1 9v9H31v-9c-2-2-3-5-1-9Z"
        fill="#c98d4e"
      />
      <Path
        d="M32 35c5-5 17-5 21 0 1 3 0 5-1 7v8H33v-8c-1-2-2-4-1-7Z"
        fill="#eccf9b"
      />
      <Path d="M37 40c4-3 10-2 11 2s-4 7-8 5-6-5-3-7Z" fill="#f8e6a8" />
    </ShopPhoto>
  )
}

const JUG = 'M29 30c0-3 2-5 4-5h16l8-3-4 9c7 8 9 32 1 43H31c-9-10-8-34-2-44Z'

function JugPhoto({ color }: ColoredPhotoProps) {
  return (
    <ShopPhoto table="#b3a99c" wall="#d9d2c7">
      <Ellipse cx={45} cy={74} fill="#6d6255" opacity={0.45} rx={22} ry={3.6} />
      <Path
        d="M30 34c-15-3-17 24-3 25"
        fill="none"
        stroke={color}
        strokeWidth={4.4}
      />
      <Path
        d="M30 34c-15-3-17 24-3 25"
        fill="none"
        opacity={0.12}
        stroke="#000000"
        strokeWidth={4.4}
      />
      <Path d={JUG} fill={color} />
      <Path d={JUG} fill={SIDE_LIGHT} />
      <Path d="M31 27c5-3 17-3 23-4-3 5-19 7-23 4Z" fill="#faf7f0" />
    </ShopPhoto>
  )
}

interface ProductPhotoProps {
  productId: string
  // The glaze or the cloth.
  color: string
}

export function ProductPhoto({ productId, color }: ProductPhotoProps) {
  switch (productId) {
    case 'bowl':
      return <BowlPhoto />

    case 'apron':
      return <ApronPhoto color={color} />

    case 'cup':
      return <CupPhoto color={color} />

    case 'vase':
      return <VasePhoto color={color} />

    case 'plate':
      return <PlatePhoto />

    default:
      return <JugPhoto color={color} />
  }
}

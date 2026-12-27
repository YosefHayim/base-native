import type { ReactNode } from 'react'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'

// Stand in for the photos of a small pottery shop. They keep their own colors
// in light and dark, as photos do.
interface ShopPhotoProps {
  wall: string
  table: string
  children: ReactNode
}

function ShopPhoto({ wall, table, children }: ShopPhotoProps) {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 84 84"
      width="100%"
    >
      <Rect fill={wall} height={84} width={84} />
      <Rect fill={table} height={26} width={84} y={58} />
      {children}
    </Svg>
  )
}

const SPECKLES = [
  { left: 26, top: 48 },
  { left: 33, top: 54 },
  { left: 38, top: 47 },
  { left: 45, top: 58 },
  { left: 49, top: 50 },
  { left: 56, top: 47 },
  { left: 36, top: 61 },
  { left: 53, top: 56 },
  { left: 42, top: 52 },
]

export function BowlPicture() {
  return (
    <ShopPhoto table="#cdbba4" wall="#e6dccd">
      <Ellipse cx={45} cy={68} fill="#a8947b" opacity={0.5} rx={24} ry={4} />
      <Path d="M15 41c1 16 11 27 27 27s26-11 27-27Z" fill="#f6f0e4" />
      <Path d="M50 67c11-3 18-13 19-26h-9c0 12-3 20-10 26Z" fill="#d9cdb9" />
      <Ellipse cx={42} cy={41} fill="#fdf9f1" rx={27} ry={7} />
      <Ellipse cx={42} cy={42} fill="#8c6a4e" rx={24} ry={5} />
      <Path d="M20 43c5-3 38-4 44 0-7 5-37 5-44 0Z" fill="#a5805f" />
      {SPECKLES.map(function showSpeckle({ left, top }) {
        return <Circle key={left} cx={left} cy={top} fill="#77593f" r={0.9} />
      })}
    </ShopPhoto>
  )
}

export function ApronPicture() {
  return (
    <ShopPhoto table="#b9b3a4" wall="#d8d5ca">
      <Path
        d="M32 18c0-9 20-9 20 0"
        fill="none"
        stroke="#8a7a5f"
        strokeWidth={2.4}
      />
      <Path
        d="M31 17h22l3 16c5 1 9 4 10 7l-3 36H21l-3-36c1-3 5-6 10-7Z"
        fill="#c4a878"
      />
      <Path d="M53 17l3 16c5 1 9 4 10 7l-3 36h-8l1-34Z" fill="#a98d60" />
      <Path d="M31 48h23v14c0 3-2 5-5 5H36c-3 0-5-2-5-5Z" fill="#b39768" />
      <Path
        d="M31 51h23M42.500 48v19"
        stroke="#94794f"
        strokeDasharray="2 1.500"
        strokeWidth={0.8}
      />
    </ShopPhoto>
  )
}

export function CupPicture() {
  return (
    <ShopPhoto table="#8f9c97" wall="#b9c5c0">
      <Ellipse cx={43} cy={66} fill="#66736e" opacity={0.5} rx={26} ry={4} />
      <Ellipse cx={40} cy={63} fill="#eef1ee" rx={25} ry={5} />
      <Path
        d="M55 42c12-3 13 13-2 13"
        fill="none"
        stroke="#2f5550"
        strokeWidth={4}
      />
      <Path d="M24 36h32c0 15-4 26-16 26S24 51 24 36Z" fill="#3c6a63" />
      <Path d="M44 62c9-2 12-12 12-26h-7c0 12-1 21-5 26Z" fill="#2f5550" />
      <Ellipse cx={40} cy={36} fill="#5d8a82" rx={16} ry={4} />
      <Ellipse cx={40} cy={36.5} fill="#3b2a20" rx={13.5} ry={2.8} />
    </ShopPhoto>
  )
}

export function VasePicture() {
  return (
    <ShopPhoto table="#b98f78" wall="#ddbda9">
      <Path
        d="M43 24C41 14 45 8 52 5M42 24c-1-9-6-14-13-15"
        fill="none"
        stroke="#6c7350"
        strokeWidth={1.6}
      />
      <G fill="#7f8860">
        <Ellipse cx={53} cy={6} rx={5} ry={2.6} />
        <Ellipse cx={47} cy={13} rx={4} ry={2.2} />
        <Ellipse cx={29} cy={9} rx={5} ry={2.6} />
        <Ellipse cx={36} cy={14} rx={4} ry={2.2} />
      </G>
      <Ellipse cx={46} cy={74} fill="#8f6a55" opacity={0.5} rx={18} ry={3.5} />
      <Path
        d="M38 23h9c0 8 1 11 6 17 8 10 5 25-1 34H33c-7-9-9-24-1-34 5-6 6-9 6-17Z"
        fill="#fbf7f1"
      />
      <Path
        d="M47 23c0 8 1 11 6 17 8 10 5 25-1 34h-7c7-10 8-24 2-34-4-6-5-9-5-17Z"
        fill="#e0d5c8"
      />
    </ShopPhoto>
  )
}

// What the courier took a photo of.
export function DoorstepPicture() {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 320 180"
      width="100%"
    >
      <Rect fill="#cfc6b8" height={180} width={320} />
      <Path
        d="M0 30h320M0 60h320M0 90h320M0 120h320"
        stroke="#bfb5a5"
        strokeWidth={1.5}
      />
      <Rect fill="#e9e3d8" height={156} width={128} x={96} />
      <Rect fill="#2f4a4a" height={146} width={108} x={106} />
      <Rect fill="#3a5858" height={52} rx={2} width={36} x={116} y={10} />
      <Rect fill="#3a5858" height={52} rx={2} width={36} x={166} y={10} />
      <Rect fill="#3a5858" height={52} rx={2} width={86} x={116} y={76} />
      <Circle cx={200} cy={69} fill="#d9b56a" r={4} />
      <Rect fill="#a59a88" height={34} width={320} y={146} />
      <Rect fill="#8d6c4b" height={12} rx={2} width={132} x={94} y={150} />
      <Ellipse cx={176} cy={158} fill="#5f4730" opacity={0.6} rx={46} ry={5} />
      <Path d="M136 106h64v50h-64Z" fill="#c99f6b" />
      <Path d="M200 106l14-8v48l-14 10Z" fill="#a67f50" />
      <Path d="M136 106l14-8h64l-14 8Z" fill="#dcb684" />
      <Path d="M162 106l14-8h10l-13 8v18h-11Z" fill="#efe0c6" />
      <Path d="M36 104h34l-5 46H41Z" fill="#b8694c" />
      <G fill="#66794f">
        <Ellipse cx={53} cy={78} rx={10} ry={28} />
        <Ellipse cx={37} cy={88} rx={8} ry={20} transform="rotate(-28 37 88)" />
        <Ellipse cx={69} cy={88} rx={8} ry={20} transform="rotate(28 69 88)" />
      </G>
    </Svg>
  )
}

// Stands where your app puts its real map.
export function DeliveryMapPicture() {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 320 200"
      width="100%"
    >
      <Rect fill="#e9e6df" height={200} width={320} />
      <Path d="M206 0h114v72c-46 8-90-14-114-72Z" fill="#cfdcc0" />
      <Path d="M0 158c60-18 96 22 160 12s96-34 160-20v50H0Z" fill="#bfd5de" />
      <Path
        d="M-10 58c70 6 120-6 180 22s90 36 160 30M70-10l26 170M178-10c-6 60-10 100 8 176M262-10l-22 170M-10 118c80-10 160-14 340-8"
        fill="none"
        stroke="#ffffff"
        strokeWidth={9}
      />
      <Path
        d="M79 50c36 0 64 6 92 30 20 10 44 18 74 24"
        fill="none"
        stroke="#1f1f1f"
        strokeLinecap="round"
        strokeWidth={4}
      />
      <Circle cx={245} cy={104} fill="#1f1f1f" r={12} />
      <Path
        d="M239.500 104l5.500-5 5.500 5M241 103v6h8v-6"
        fill="none"
        stroke="#ffffff"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
      />
      <Circle cx={79} cy={50} fill="#ffffff" r={12} />
      <Circle cx={79} cy={50} fill="#1f1f1f" r={6} />
    </Svg>
  )
}

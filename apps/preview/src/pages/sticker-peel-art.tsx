import type { Sticker } from 'base-native/sticker-peel'
import type { ReactNode } from 'react'
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  Path,
  Rect,
} from 'react-native-svg'

import copy from '@/copy/sticker-peel.json'

const INK = '#1d2f4a'
const BLUE = '#2a5fa8'
const PALE_BLUE = '#b9d2ea'
const CREAM = '#f7eedb'
const OCHRE = '#e2a63d'
const CLAY = '#c65a3a'
const WINE = '#6f1d38'
const GREEN = '#35604f'
const SILVER = '#8fa9bd'

const BOAT_OUTLINE =
  'M50 2C70 2 84 14 85 34C86 44 85 50 84 55C92 53 99 58 98 66C96 84 82 96 62 97H36C17 96 5 85 2 68C1 60 8 54 16 56C14 50 13 44 14 34C16 14 30 2 50 2Z'
const BOTTLE_OUTLINE =
  'M37 1H48C54 1 57 5 57 10V25C61 29 64 33 65 38C70 34 78 34 85 35C93 36 97 42 96 50C95 58 91 64 86 68V79C94 82 96 90 91 95C89 98 86 99 82 99H25C19 99 16 95 16 89V43C16 35 21 29 27 25V10C27 5 31 1 37 1Z'
const TRAM_OUTLINE =
  'M50 1C56 1 59 5 60 9H74C83 9 89 15 89 24V76C89 82 88 85 92 90C95 95 91 99 86 99H14C9 99 5 95 8 90C12 85 11 82 11 76V24C11 15 17 9 26 9H40C41 5 44 1 50 1Z'
const SARDINE_OUTLINE =
  'M4 62C-2 52 12 34 30 26C48 18 64 20 74 26C80 17 90 12 96 17C101 22 97 34 92 42C97 49 100 62 95 67C88 72 78 66 72 59C62 72 46 81 28 80C16 79 7 71 4 62Z'

export const portoStickers: Sticker[] = [
  {
    id: 'tile',
    label: copy.stickers.tile,
    outline: 'square',
    content: <Tile />,
  },
  {
    id: 'bridge',
    label: copy.stickers.bridge,
    outline: 'circle',
    content: <Bridge />,
  },
  {
    id: 'boat',
    label: copy.stickers.boat,
    outline: BOAT_OUTLINE,
    content: <Boat />,
  },
  {
    id: 'port',
    label: copy.stickers.port,
    outline: BOTTLE_OUTLINE,
    content: <PortWine />,
  },
  {
    id: 'tram',
    label: copy.stickers.tram,
    outline: TRAM_OUTLINE,
    content: <Tram />,
  },
  {
    id: 'sardine',
    label: copy.stickers.sardine,
    outline: SARDINE_OUTLINE,
    content: <Sardine />,
  },
]

function Art({ children }: { children: ReactNode }) {
  return (
    <Svg fill="none" height="100%" viewBox="0 0 100 100" width="100%">
      {children}
    </Svg>
  )
}

function Tile() {
  return (
    <Art>
      <Defs>
        <ClipPath id="porto-tile">
          <Rect height={84} rx={15} width={84} x={8} y={8} />
        </ClipPath>
      </Defs>
      <G clipPath="url(#porto-tile)">
        <Rect fill="#eef4fa" height={84} width={84} x={8} y={8} />
        {TILE_CORNERS.map(function drawCorner({ x, y }) {
          return (
            <G key={`${x}-${y}`}>
              <Circle cx={x} cy={y} fill={PALE_BLUE} r={30} />
              <Circle cx={x} cy={y} r={30} stroke={BLUE} strokeWidth={2} />
              <Circle cx={x} cy={y} fill={BLUE} r={21} />
              <Circle cx={x} cy={y} r={14} stroke="#eef4fa" strokeWidth={2} />
              <Circle cx={x} cy={y} fill={OCHRE} r={8} />
            </G>
          )
        })}
        {[0, 90, 180, 270].map(function drawPetal(degrees) {
          return (
            <G key={degrees} transform={`rotate(${degrees} 50 50)`}>
              <Path
                d="M50 50C40 38 42 24 50 14C58 24 60 38 50 50Z"
                fill={BLUE}
              />
              <Path
                d="M50 44C46 37 47 29 50 23C53 29 54 37 50 44Z"
                fill={INK}
              />
              <Path
                d="M50 50C54 42 60 36 68 32C64 40 58 46 50 50Z"
                fill={PALE_BLUE}
                stroke={BLUE}
                strokeWidth={1.2}
              />
            </G>
          )
        })}
        <Circle cx={50} cy={50} fill={OCHRE} r={6} />
        <Circle cx={50} cy={50} fill={CREAM} r={2.4} />
      </G>
    </Art>
  )
}

function Bridge() {
  return (
    <Art>
      <Defs>
        <ClipPath id="porto-bridge">
          <Circle cx={50} cy={50} r={42} />
        </ClipPath>
      </Defs>
      <G clipPath="url(#porto-bridge)">
        <Rect fill="#f3cf9d" height={100} width={100} />
        <Rect fill="#eeb67f" height={22} width={100} y={42} />
        <Circle cx={65} cy={37} fill="#fdf3dc" r={10} />
        <Path d="M0 60L12 46L22 52L30 44L38 58V70H0Z" fill={CLAY} />
        <Path d="M100 62L90 44L80 50L73 45L64 60V70H100Z" fill="#a84a35" />
        <Rect fill={BLUE} height={36} width={100} y={67} />
        <Path
          d="M14 75H34M44 73H70M30 81H58M66 80H86M42 87H62"
          stroke={PALE_BLUE}
          strokeLinecap="round"
          strokeWidth={1.6}
        />
        <Path d="M4 33H96" stroke={INK} strokeWidth={3.4} />
        <Path d="M10 66C22 30 78 30 90 66" stroke={INK} strokeWidth={3.2} />
        <Path d="M17 66C29 40 71 40 83 66" stroke={INK} strokeWidth={1.8} />
        <Path d="M6 64H94" stroke={INK} strokeWidth={2.6} />
        <Path
          d="M22 34V50M30 34V44M38 34V40M62 34V40M70 34V44M78 34V50M34 46V64M42 43V64M50 42V64M58 43V64M66 46V64M26 52V64M74 52V64"
          stroke={INK}
          strokeWidth={1.2}
        />
        <Path
          d="M14 60L20 53L22 48L28 47L31 42L37 43L40 39L46 42L50 38L54 42L60 39L63 43L69 42L72 47L78 48L80 53L86 60"
          stroke={INK}
          strokeLinejoin="round"
          strokeWidth={1}
        />
      </G>
    </Art>
  )
}

function Boat() {
  return (
    <Art>
      <Path d="M50 8V66" stroke={INK} strokeWidth={2.2} />
      <Path
        d="M22 17C40 12 60 12 78 17C81 30 80 43 76 53C60 48 40 48 24 53C20 43 19 30 22 17Z"
        fill={CREAM}
        stroke={INK}
        strokeWidth={1.4}
      />
      <Path
        d="M37 14C34 26 34 38 37 49C32 50 28 51 24 53C20 43 19 30 22 17C27 15 32 14 37 14Z"
        fill={CLAY}
      />
      <Path
        d="M63 14C66 26 66 38 63 49C68 50 72 51 76 53C80 43 81 30 78 17C73 15 68 14 63 14Z"
        fill={CLAY}
      />
      <Path
        d="M50 21L53 28L60 29L55 34L56 41L50 38L44 41L45 34L40 29L47 28Z"
        fill={OCHRE}
      />
      <Path d="M20 16C40 10 60 10 80 16" stroke={INK} strokeWidth={2} />
      <G fill={WINE} stroke={INK} strokeWidth={1}>
        <Ellipse cx={34} cy={63} rx={7} ry={5.5} />
        <Ellipse cx={48} cy={63} rx={7} ry={5.5} />
        <Ellipse cx={62} cy={63} rx={7} ry={5.5} />
      </G>
      <Path
        d="M8 62C14 70 22 71 30 71H68C78 71 86 68 92 60C92 76 80 86 62 86H38C20 86 9 78 8 62Z"
        fill={INK}
      />
      <Path
        d="M12 71C18 77 26 78 34 78H66C76 78 83 76 89 70"
        stroke={OCHRE}
        strokeWidth={1.8}
      />
      <Path
        d="M18 91C24 88 28 88 34 91C40 94 44 94 50 91C56 88 60 88 66 91C72 94 76 94 82 90"
        stroke={BLUE}
        strokeLinecap="round"
        strokeWidth={2.2}
      />
    </Art>
  )
}

function PortWine() {
  return (
    <Art>
      <Path
        d="M35 25V9H49V25C55 29 59 34 59 42V87C59 91 57 93 53 93H29C25 93 23 91 23 87V42C23 34 28 29 35 25Z"
        fill={GREEN}
      />
      <Path d="M35 7H49V21H35Z" fill={WINE} />
      <Path d="M35 17.5H49" stroke={OCHRE} strokeWidth={1.4} />
      <Rect fill={CREAM} height={31} width={36} x={23} y={47} />
      <Path d="M23 50.5H59M23 74.5H59" stroke={OCHRE} strokeWidth={1.2} />
      <Path
        d="M41 54L43.4 59L49 59.6L44.8 63.2L46 68.6L41 65.8L36 68.6L37.2 63.2L33 59.6L38.6 59Z"
        fill={WINE}
      />
      <Path
        d="M29 40C30 36 33 33 36 31"
        stroke="#8db3a2"
        strokeLinecap="round"
        strokeWidth={2.2}
      />
      <Path
        d="M66 41H90C91 55 87 64 80 66V86C85 87 88 89 88 92H68C68 89 71 87 76 86V66C69 64 65 55 66 41Z"
        fill="#e6eef2"
        stroke={INK}
        strokeLinejoin="round"
        strokeWidth={1.4}
      />
      <Path
        d="M67.4 49H88.6C88 57 85 62 78 62.5C71 62 68 57 67.4 49Z"
        fill="#a02746"
      />
      <Path d="M67.4 49H88.6" stroke="#d8738a" strokeWidth={1.4} />
    </Art>
  )
}

function Tram() {
  return (
    <Art>
      <Rect fill={INK} height={7} rx={3} width={52} x={24} y={86} />
      <Rect fill={OCHRE} height={74} rx={10} width={66} x={17} y={14} />
      <Path d="M17 26C17 18 21 14 27 14H73C79 14 83 18 83 26Z" fill={CREAM} />
      <Rect fill={INK} height={9} rx={2} width={30} x={35} y={16} />
      <Path
        d="M40 20.5H60"
        stroke={OCHRE}
        strokeDasharray="3 2"
        strokeWidth={2.4}
      />
      <Path d="M17 29H83" stroke={INK} strokeWidth={1.4} />
      <G fill="#cfe2ee" stroke={INK} strokeWidth={1.4}>
        <Rect height={22} rx={2.5} width={14} x={21} y={33} />
        <Rect height={22} rx={2.5} width={26} x={37} y={33} />
        <Rect height={22} rx={2.5} width={14} x={65} y={33} />
      </G>
      <Path
        d="M41 51L50 37M46 51L55 37M23.5 49L30 38M68 49L75 38"
        stroke="#ffffff"
        strokeLinecap="round"
        strokeWidth={1.6}
      />
      <Rect fill={CREAM} height={16} width={66} x={17} y={60} />
      <Path d="M17 60H83M17 76H83" stroke={INK} strokeWidth={1.2} />
      <Circle
        cx={50}
        cy={68}
        fill="#fff7df"
        r={8}
        stroke={INK}
        strokeWidth={2}
      />
      <Circle cx={50} cy={68} fill={OCHRE} r={3.4} />
      <Circle cx={26} cy={82} fill={CLAY} r={2.6} />
      <Circle cx={74} cy={82} fill={CLAY} r={2.6} />
      <Path d="M50 6V14M43 7H57" stroke={INK} strokeWidth={2} />
    </Art>
  )
}

function Sardine() {
  return (
    <Art>
      <Path
        d="M73 40C79 28 86 20 92 21C95 24 90 34 85 42C91 50 93 59 91 62C86 64 77 58 70 48Z"
        fill={BLUE}
      />
      <Path
        d="M9 60C8 50 20 38 34 32C52 25 68 28 77 41C70 58 50 74 29 74C18 74 10 68 9 60Z"
        fill="#dfe8ee"
      />
      <Path
        d="M9 60C8 50 20 38 34 32C52 25 68 28 77 41C60 38 34 44 9 60Z"
        fill={BLUE}
      />
      <Path
        d="M27 50C44 41 62 38 77 41C74 48 69 54 63 59"
        stroke={SILVER}
        strokeWidth={1.6}
      />
      <Path
        d="M27 40C33 48 35 60 31 73"
        stroke={INK}
        strokeLinecap="round"
        strokeWidth={1.8}
      />
      <G stroke={SILVER} strokeLinecap="round" strokeWidth={1.6}>
        <Path d="M40 50C43 53 43 57 41 60" />
        <Path d="M48 47C51 50 51 54 49 57" />
        <Path d="M56 45C59 48 59 52 57 55" />
        <Path d="M42 62C45 64 45 67 43 69" />
        <Path d="M51 59C54 61 54 64 52 66" />
      </G>
      <Path d="M43 29C49 21 58 21 62 28Z" fill={INK} />
      <Path d="M40 71C44 78 51 77 52 67Z" fill={INK} />
      <Circle cx={20} cy={55} fill="#ffffff" r={4.4} />
      <Circle cx={20} cy={55} fill={INK} r={2.4} />
      <Path
        d="M9 61L17 63"
        stroke={INK}
        strokeLinecap="round"
        strokeWidth={1.4}
      />
    </Art>
  )
}

const TILE_CORNERS = [
  { x: 8, y: 8 },
  { x: 92, y: 8 },
  { x: 8, y: 92 },
  { x: 92, y: 92 },
]

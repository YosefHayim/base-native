import { memo, useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

import { SoftShape } from './soft-shape'

// The colons that React puts in an id break the address of a gradient.
function useSafeId(): string {
  return `room${useId().split(':').join('')}`
}

interface RoomThing {
  id: string
  path: string
  color: string
  blur: number
}

// From the back of the studio to the front.
const STUDIO_THINGS: readonly RoomThing[] = [
  {
    id: 'window',
    path: 'M-30 64H118V430H-30Z',
    color: '#f8f4ea',
    blur: 15,
  },
  {
    id: 'garden',
    path: 'M-30 330C10 300 40 340 70 318C96 304 110 330 114 340V426H-30Z',
    color: '#c3ccb4',
    blur: 18,
  },
  {
    id: 'bars',
    path: 'M44 64H50V430H44ZM-30 236H118V242H-30Z',
    color: '#d9cfbf',
    blur: 5,
  },
  { id: 'sill', path: 'M-30 436H132V450H-30Z', color: '#e9dfcf', blur: 7 },
  {
    id: 'upper board',
    path: 'M176 232H420V240H176Z',
    color: '#80634c',
    blur: 6,
  },
  {
    id: 'tall vase',
    path: 'M192 228C178 214 180 198 198 192H220C238 198 240 214 226 228Z',
    color: '#6f8496',
    blur: 7,
  },
  {
    id: 'white bowl',
    path: 'M240 206H288C286 222 276 229 264 229C252 229 242 222 240 206Z',
    color: '#eee6d9',
    blur: 7,
  },
  {
    id: 'red jug',
    path: 'M316 229C304 200 310 172 322 160H344C356 172 360 200 350 229Z',
    color: '#b06a4e',
    blur: 8,
  },
  {
    id: 'middle board',
    path: 'M288 452H420V460H288Z',
    color: '#77593f',
    blur: 6,
  },
  {
    id: 'cream pot',
    path: 'M302 449C290 426 294 402 306 394H336C348 402 352 426 340 449Z',
    color: '#e6d9c4',
    blur: 8,
  },
  { id: 'blue cup', path: 'M358 449V404H398V449Z', color: '#5d7387', blur: 8 },
  {
    id: 'lower board',
    path: 'M300 590H420V598H300Z',
    color: '#6d5039',
    blur: 6,
  },
  {
    id: 'dark jar',
    path: 'M316 587C304 562 308 528 322 516H352C366 528 370 562 358 587Z',
    color: '#5a4a42',
    blur: 9,
  },
  {
    id: 'glazed plate',
    path: 'M372 587C366 566 376 536 396 530V587Z',
    color: '#c98e67',
    blur: 8,
  },
  { id: 'bench', path: 'M-30 612H76V880H-30Z', color: '#8c6e55', blur: 12 },
  {
    id: 'bucket',
    path: 'M-8 606L-2 548H50L56 606Z',
    color: '#b9a48b',
    blur: 9,
  },
  {
    id: 'brushes',
    path: 'M12 552L4 494L10 493L20 552ZM26 552L30 484L36 485L34 552Z',
    color: '#6f5441',
    blur: 4,
  },
]

// A ceramics studio in the late morning, out of focus behind her.
export const Studio = memo(function Studio() {
  const wallId = useSafeId()
  const daylightId = useSafeId()
  const lampId = useSafeId()
  const shadeId = useSafeId()

  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 390 857"
        width="100%"
      >
        <Defs>
          <LinearGradient id={wallId} x1="0" x2="1" y1="0.2" y2="0.6">
            <Stop offset="0" stopColor="#dccdb8" />
            <Stop offset="0.5" stopColor="#c3ab92" />
            <Stop offset="1" stopColor="#96765f" />
          </LinearGradient>
          <RadialGradient cx="0.08" cy="0.3" id={daylightId} r="0.62">
            <Stop offset="0" stopColor="#fffaf0" stopOpacity={0.75} />
            <Stop offset="1" stopColor="#fffaf0" stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={lampId}>
            <Stop offset="0" stopColor="#ffd9a0" stopOpacity={0.85} />
            <Stop offset="0.25" stopColor="#ffc27c" stopOpacity={0.45} />
            <Stop offset="1" stopColor="#ffb469" stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id={shadeId} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0.6" stopColor="#4a3326" stopOpacity={0} />
            <Stop offset="1" stopColor="#4a3326" stopOpacity={0.55} />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${wallId})`} height={857} width={390} />
        {STUDIO_THINGS.map(function drawThing(thing) {
          return (
            <SoftShape
              blur={thing.blur}
              color={thing.color}
              key={thing.id}
              path={thing.path}
            />
          )
        })}
        <Ellipse cx={362} cy={340} fill={`url(#${lampId})`} rx={150} ry={170} />
        <Rect fill={`url(#${daylightId})`} height={857} width={390} />
        <Rect fill={`url(#${shadeId})`} height={857} width={390} />
      </Svg>
    </View>
  )
})

const HOME_THINGS: readonly RoomThing[] = [
  { id: 'curtain', path: 'M-8 -6H22V120H-8Z', color: '#eef0ee', blur: 6 },
  { id: 'picture', path: 'M70 14H94V46H70Z', color: '#e8e2d8', blur: 2.4 },
  {
    id: 'hill',
    path: 'M73 42V32C79 26 84 34 91 30V42Z',
    color: '#8496a0',
    blur: 2,
  },
  {
    id: 'plant',
    path: 'M88 104C82 92 84 78 92 70C100 78 106 92 100 104Z',
    color: '#73836b',
    blur: 4,
  },
  { id: 'sofa', path: 'M-8 112H112V150H-8Z', color: '#76828a', blur: 5 },
]

// Your own room, in the small tile.
export const Home = memo(function Home() {
  const wallId = useSafeId()

  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 104 146"
        width="100%"
      >
        <Defs>
          <LinearGradient id={wallId} x1="0" x2="1" y1="0" y2="0.4">
            <Stop offset="0" stopColor="#dfe2e0" />
            <Stop offset="1" stopColor="#a3aeae" />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${wallId})`} height={146} width={104} />
        {HOME_THINGS.map(function drawThing(thing) {
          return (
            <SoftShape
              blur={thing.blur}
              color={thing.color}
              key={thing.id}
              path={thing.path}
            />
          )
        })}
      </Svg>
    </View>
  )
})

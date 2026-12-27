import { useId } from 'react'
import { StyleSheet } from 'react-native'
import Svg, { Defs, G, LinearGradient, Path, Stop } from 'react-native-svg'

export const CALL_WIDTH = 390
export const CALL_HEIGHT = 857

interface OutOfFocusProps {
  path: string
  color: string
  blur: number
}

// Phones can't blur a drawing cheaply. A few faint edges around a shape look
// like a lens that is focused on something nearer.
// From the widest edge to the narrowest, as a share of the blur.
const EDGES = [2.7, 2.4, 2.1, 1.8, 1.5, 1.2, 0.9, 0.6, 0.3]

function OutOfFocus({ path, color, blur }: OutOfFocusProps) {
  return (
    <G>
      {EDGES.map(function drawEdge(share, place) {
        // Each edge covers as much more as the one before, all the way in.
        const opacity = 1 / (EDGES.length + 1 - place)

        return (
          <Path
            d={path}
            fill="none"
            key={share}
            stroke={color}
            strokeLinejoin="round"
            strokeOpacity={opacity}
            strokeWidth={blur * share}
          />
        )
      })}
      <Path d={path} fill={color} />
    </G>
  )
}

interface FarShape {
  path: string
  color: string
  blur: number
}

const ROOM: readonly FarShape[] = [
  // The window.
  { path: 'M-40 60L62 84L62 520L-40 560Z', color: '#f8f4ec', blur: 16 },
  { path: 'M-40 286L62 288L62 298L-40 298Z', color: '#d8cdbe', blur: 7 },
  { path: 'M12 70L20 72L20 540L12 543Z', color: '#d8cdbe', blur: 7 },
  // The ledge under it.
  { path: 'M-40 604L96 590L96 606L-40 622Z', color: '#a58e78', blur: 9 },
  // Three shelves.
  { path: 'M252 172L430 172L430 184L252 184Z', color: '#8d7561', blur: 8 },
  { path: 'M262 466L430 466L430 479L262 479Z', color: '#8d7561', blur: 8 },
]

const SHELF_SHADOWS: readonly FarShape[] = [
  { path: 'M264 190L430 190L430 212L284 212Z', color: '#a99b8c', blur: 10 },
  { path: 'M274 485L430 485L430 510L294 510Z', color: '#a99b8c', blur: 10 },
]

const POTS: readonly FarShape[] = [
  // On the upper shelf.
  {
    path: 'M282 170C268 158 268 132 284 122L284 108L304 108L304 122C320 132 320 158 306 170Z',
    color: '#76899a',
    blur: 8,
  },
  {
    path: 'M280 164C270 152 272 134 286 126L288 112L293 112C292 132 284 144 286 166Z',
    color: '#a3b3c0',
    blur: 5,
  },
  {
    path: 'M330 170C322 160 318 144 318 132L374 132C374 144 370 160 362 170Z',
    color: '#e6ded1',
    blur: 8,
  },
  {
    path: 'M352 170C360 158 362 146 362 134L374 132C374 144 370 160 362 170Z',
    color: '#b9ad9d',
    blur: 5,
  },
  // On the middle shelf.
  {
    path: 'M296 464C280 446 280 410 298 396C301 390 301 382 298 374L324 374C321 382 321 390 324 396C342 410 342 446 326 464Z',
    color: '#ab6043',
    blur: 9,
  },
  {
    path: 'M293 456C283 440 286 414 300 402C305 394 305 384 303 377L309 377C311 390 306 404 301 414C296 428 296 444 300 460Z',
    color: '#d29070',
    blur: 5,
  },
  {
    path: 'M352 464C344 452 342 436 342 424L410 424L410 464Z',
    color: '#d8cfc1',
    blur: 9,
  },
  // On the ledge.
  {
    path: 'M42 596C30 580 30 556 44 546L46 508L60 508L62 546C76 556 76 578 66 594Z',
    color: '#5f7382',
    blur: 10,
  },
  {
    path: 'M42 588C34 574 38 558 48 550L50 512L54 512C54 540 50 556 46 566C44 574 45 582 47 590Z',
    color: '#93a6b3',
    blur: 5,
  },
  {
    path: 'M-20 604C-26 592 -26 574 -24 566L22 562C24 578 20 594 12 601Z',
    color: '#e9e1d4',
    blur: 10,
  },
]

export function Studio() {
  const wallId = `studio-wall-${useId().replaceAll(':', '')}`

  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
      viewBox={`0 0 ${CALL_WIDTH} ${CALL_HEIGHT}`}
      width="100%"
    >
      <Defs>
        {/* The edge of the window's light, as soft as everything far away. */}
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={wallId}
          x1={122}
          x2={172}
          y1={425}
          y2={435}
        >
          <Stop offset={0} stopColor="#ded5c8" />
          <Stop offset={1} stopColor="#bcb0a1" />
        </LinearGradient>
      </Defs>
      <Path d="M-60 -40H460V900H-60Z" fill={`url(#${wallId})`} />
      <FarShapes shapes={ROOM} />
      <FarShapes shapes={SHELF_SHADOWS} />
      <FarShapes shapes={POTS} />
    </Svg>
  )
}

interface FarShapesProps {
  shapes: readonly FarShape[]
}

function FarShapes({ shapes }: FarShapesProps) {
  return shapes.map(function drawShape(shape) {
    return (
      <OutOfFocus
        blur={shape.blur}
        color={shape.color}
        key={shape.path}
        path={shape.path}
      />
    )
  })
}

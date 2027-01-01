import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

interface SoftShapeProps {
  outline: string
  color: string
  // How far out of focus it is, in points.
  blur?: number
}

const BLUR_STEPS = [0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1, 1.15, 1.3, 1.45]

// Out of focus without a filter: the edge fades out in wider and wider lines.
function SoftShape({ outline, color, blur = 12 }: SoftShapeProps) {
  return (
    <G>
      {BLUR_STEPS.map(function drawEdge(step) {
        return (
          <Path
            d={outline}
            fill={color}
            key={step}
            opacity={0.2}
            stroke={color}
            strokeLinejoin="round"
            strokeWidth={blur * step * 2}
          />
        )
      })}
    </G>
  )
}

interface SoftPotProps {
  outline: string
  color: string
  // The middle of the pot and half of how high it is.
  middle: readonly [x: number, y: number, reach: number]
}

// Clay in the same light as her face: bright on the left, dark on the right.
function SoftPot({ outline, color, middle }: SoftPotProps) {
  const [middleX, middleY, reach] = middle

  return (
    <G>
      <SoftShape blur={11} color={color} outline={outline} />
      <Ellipse
        cx={middleX + 18}
        cy={middleY + 4}
        fill="url(#studio-a-shade)"
        rx={24}
        ry={reach}
      />
      <Ellipse
        cx={middleX - 12}
        cy={middleY - 5}
        fill="url(#studio-a-gleam)"
        rx={20}
        ry={reach}
      />
    </G>
  )
}

// A shelf of pots and a window, as a phone camera would leave them behind her.
export function CeramicsStudio() {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 390 857"
      width="100%"
    >
      <Defs>
        <LinearGradient id="studio-a-wall" x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor="#efe6d9" />
          <Stop offset="0.45" stopColor="#cdbfae" />
          <Stop offset="1" stopColor="#84766a" />
        </LinearGradient>
        <RadialGradient
          cx="40"
          cy="250"
          gradientUnits="userSpaceOnUse"
          id="studio-a-daylight"
          r="330"
        >
          <Stop offset="0" stopColor="#fffaf0" stopOpacity="0.95" />
          <Stop offset="0.45" stopColor="#fff3df" stopOpacity="0.45" />
          <Stop offset="1" stopColor="#fff3df" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="studio-a-gleam">
          <Stop offset="0" stopColor="#fff6e8" stopOpacity="0.32" />
          <Stop offset="0.5" stopColor="#fff6e8" stopOpacity="0.14" />
          <Stop offset="1" stopColor="#fff6e8" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="studio-a-shade">
          <Stop offset="0" stopColor="#2a1a12" stopOpacity="0.26" />
          <Stop offset="0.5" stopColor="#2a1a12" stopOpacity="0.12" />
          <Stop offset="1" stopColor="#2a1a12" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      <Rect fill="url(#studio-a-wall)" height="857" width="390" />

      <SoftShape
        blur={16}
        color="#fffdf6"
        outline="M-40 60L112 60L112 400L-40 400Z"
      />
      <SoftShape
        blur={7}
        color="#cbb9a3"
        outline="M36 50L42 50L42 404L36 404Z"
      />
      <SoftShape
        blur={7}
        color="#cbb9a3"
        outline="M-20 222L112 222L112 228L-20 228Z"
      />
      <Rect fill="url(#studio-a-daylight)" height="857" width="390" />

      <SoftShape
        blur={9}
        color="#7d6450"
        outline="M226 210L420 210L420 219L226 219Z"
      />
      <SoftPot
        color="#6f8494"
        middle={[265, 177, 30]}
        outline="M250 208C236 190 238 160 254 146L276 146C292 160 294 190 280 208Z"
      />
      <SoftPot
        color="#e6dac8"
        middle={[326, 190, 18]}
        outline="M306 208C296 198 296 180 306 172L346 172C356 180 356 198 346 208Z"
      />

      <SoftShape
        blur={9}
        color="#75604e"
        outline="M262 404L420 404L420 414L262 414Z"
      />
      <SoftPot
        color="#b06a4b"
        middle={[321, 366, 35]}
        outline="M304 402C290 384 292 346 310 330L332 330C350 346 352 384 338 402Z"
      />
      <SoftPot
        color="#dccfbd"
        middle={[374, 383, 19]}
        outline="M356 402C346 392 346 372 358 364L396 364C404 374 404 392 394 402Z"
      />

      <SoftShape
        blur={9}
        color="#665244"
        outline="M286 566L420 566L420 577L286 577Z"
      />
      <SoftPot
        color="#54697a"
        middle={[343, 536, 28]}
        outline="M322 564C308 548 310 520 326 508L360 508C376 520 378 548 364 564Z"
      />

      <SoftShape
        blur={14}
        color="#a08a75"
        outline="M-30 590L96 590L96 860L-30 860Z"
      />
      <SoftPot
        color="#8f9a8c"
        middle={[32, 546, 42]}
        outline="M10 590C-8 566 -4 520 18 502L46 502C68 520 72 566 54 590Z"
      />

      <Ellipse
        cx="195"
        cy="857"
        fill="#3a2c24"
        opacity="0.16"
        rx="260"
        ry="190"
      />
    </Svg>
  )
}

export function QuietRoom() {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 104 146"
      width="100%"
    >
      <Defs>
        <LinearGradient id="room-a-wall" x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor="#e8ebea" />
          <Stop offset="0.55" stopColor="#b9c1c1" />
          <Stop offset="1" stopColor="#7d8789" />
        </LinearGradient>
      </Defs>
      <Rect fill="url(#room-a-wall)" height="146" width="104" />
      <SoftShape blur={5} color="#fbfbf7" outline="M-8 8L26 8L26 84L-8 84Z" />
      <SoftShape
        blur={4}
        color="#8d9791"
        outline="M80 40L112 40L112 146L80 146Z"
      />
    </Svg>
  )
}

import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'

// Drawn people in place of a camera, so a call looks like one in the docs. Head
// and shoulders always fit in, and the room goes on around them, however wide
// the picture is.
export function NoaInHerStudio() {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMax meet"
      viewBox="0 170 390 590"
      width="100%"
    >
      <Rect fill="#cfc6b8" height="1760" width="2390" x="-1000" y="-1000" />
      <Path d="M-1000 -1000H150V400H-1000Z" fill="#e4dccf" />
      <Path d="M24 40H130V300H24ZM-290 40H-50V300H-290Z" fill="#f3eee4" />
      <Path
        d="M76 40V300M24 168H130M-170 40V300M-290 168H-50"
        stroke="#d3cabb"
        strokeWidth="6"
      />

      <G>
        <Rect fill="#8d7a66" height="10" width="450" x="190" y="196" />
        <Path
          d="M430 196c-14-10-12-26 0-30h34c12 4 14 20 0 30Z"
          fill="#7d8f9c"
        />
        <Path
          d="M530 196c-10-14-8-34 2-44h20c10 10 12 30 2 44Z"
          fill="#a9634a"
        />
        <Path
          d="M440 320c-6-20-4-48 6-60h14c10 12 12 40 6 60Z"
          fill="#efe7da"
        />
        <Path
          d="M214 196c-10-14-8-34 2-44h20c10 10 12 30 2 44Z"
          fill="#7d8f9c"
        />
        <Path
          d="M262 196c-14-10-12-26 0-30h34c12 4 14 20 0 30Z"
          fill="#efe7da"
        />
        <Path
          d="M324 196c-6-20-4-48 6-60h14c10 12 12 40 6 60Z"
          fill="#a9634a"
        />
        <Rect fill="#8d7a66" height="10" width="450" x="190" y="320" />
        <Path
          d="M334 320c-14-8-12-26 0-32h30c10 6 12 24 0 32Z"
          fill="#5f7382"
        />
      </G>

      <Path d="M40 760c0-150 60-220 155-220s155 70 155 220Z" fill="#54677a" />
      <Path d="M128 760V590c20-22 114-22 134 0v170Z" fill="#d9cdb9" />
      <Path d="M164 470h62v72c-10 24-52 24-62 0Z" fill="#c98d6d" />
      <Path
        d="M110 392c-8-120 40-170 88-170s96 44 84 176c-4 60-22 90-34 100H148c-24-24-34-60-38-106Z"
        fill="#4a332a"
      />
      <Ellipse cx="195" cy="392" fill="#dda482" rx="66" ry="86" />
      <Path
        d="M128 372c4-70 34-96 72-96s60 30 62 90c-30-6-62-24-78-52-8 30-28 50-56 58Z"
        fill="#4a332a"
      />
      <Circle cx="168" cy="396" fill="#2d211c" r="6" />
      <Circle cx="222" cy="396" fill="#2d211c" r="6" />
      <Path
        d="M154 378q14-10 28-2M208 376q14-8 28 2"
        fill="none"
        stroke="#4a332a"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <Path
        d="M194 400q-8 22 4 26"
        fill="none"
        stroke="#c07f5f"
        strokeLinecap="round"
        strokeWidth="4"
      />
      <Path d="M166 438q29 28 58 0-8 32-29 32t-29-32Z" fill="#8c3b34" />
      <Path d="M171 441q24 16 48 0l-4 9q-20 8-40 0Z" fill="#f7efe6" />
    </Svg>
  )
}

export function YouAtHome() {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMax meet"
      viewBox="0 22 104 124"
      width="100%"
    >
      <Rect fill="#9fb0ac" height="746" width="904" x="-400" y="-600" />
      <Rect fill="#b7c5c1" height="746" width="440" x="-400" y="-600" />
      <Path d="M8 146c0-32 18-46 44-46s44 14 44 46Z" fill="#30363c" />
      <Path d="M43 86h18v18c-4 7-14 7-18 0Z" fill="#b87b58" />
      <Ellipse cx="52" cy="66" fill="#cf9470" rx="21" ry="27" />
      <Path
        d="M30 62c-2-24 10-32 24-32s22 10 20 32c-6-8-10-14-12-18-8 6-22 6-28 8Z"
        fill="#221c1a"
      />
      <Circle cx="44" cy="67" fill="#221c1a" r="2" />
      <Circle cx="61" cy="67" fill="#221c1a" r="2" />
      <Path
        d="M45 80q8 6 15 0"
        fill="none"
        stroke="#8c4a3a"
        strokeLinecap="round"
        strokeWidth="2.4"
      />
    </Svg>
  )
}

import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg'

interface PotteryPhotoProps {
  shape: 'vase' | 'bowl' | 'cups' | 'kiln'
  wall: string
  glaze: string
}

// Small photos of a pottery studio, drawn so that the page needs no pictures.
export function PotteryPhoto({ shape, wall, glaze }: PotteryPhotoProps) {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 100 80"
      width="100%"
    >
      <Rect fill={wall} height="80" width="100" />
      <Rect fill="#000000" height="24" opacity="0.1" width="100" y="56" />
      <PotteryThing glaze={glaze} shape={shape} />
    </Svg>
  )
}

interface PotteryThingProps {
  shape: PotteryPhotoProps['shape']
  glaze: string
}

function PotteryThing({ shape, glaze }: PotteryThingProps) {
  switch (shape) {
    case 'vase':
      return (
        <>
          <Ellipse
            cx="54"
            cy="65"
            fill="#000000"
            opacity="0.16"
            rx="19"
            ry="3"
          />
          <Path
            d="M43 15 H57 C57 23 53 24 53 30 C53 36 65 40 65 51 C65 60 59 65 50 65 C41 65 35 60 35 51 C35 40 47 36 47 30 C47 24 43 23 43 15 Z"
            fill={glaze}
          />
          <Path
            d="M57 15 C57 23 53 24 53 30 C53 36 65 40 65 51 C65 60 59 65 50 65 C58 58 57 44 50 36 C48 28 52 22 52 15 Z"
            fill="#000000"
            opacity="0.18"
          />
          <Ellipse
            cx="50"
            cy="15"
            fill="#000000"
            opacity="0.45"
            rx="7"
            ry="1.6"
          />
        </>
      )

    case 'bowl':
      return (
        <>
          <Ellipse
            cx="52"
            cy="65"
            fill="#000000"
            opacity="0.16"
            rx="26"
            ry="3"
          />
          <Path
            d="M20 38 H80 C78 55 66 65 50 65 C34 65 22 55 20 38 Z"
            fill={glaze}
          />
          <Path
            d="M80 38 C78 55 66 65 50 65 C62 60 68 50 69 38 Z"
            fill="#000000"
            opacity="0.18"
          />
          <Ellipse
            cx="50"
            cy="38"
            fill="#ffffff"
            opacity="0.85"
            rx="30"
            ry="5"
          />
          <Ellipse
            cx="50"
            cy="39"
            fill={glaze}
            opacity="0.55"
            rx="26"
            ry="3.6"
          />
        </>
      )

    case 'cups':
      return (
        <>
          <Path
            d="M20 36 H42 V60 C42 63 40 65 37 65 H25 C22 65 20 63 20 60 Z"
            fill={glaze}
          />
          <Path
            d="M56 36 H78 V60 C78 63 76 65 73 65 H61 C58 65 56 63 56 60 Z"
            fill={glaze}
          />
          <Path
            d="M42 42 C51 41 51 56 42 55 M78 42 C87 41 87 56 78 55"
            fill="none"
            stroke={glaze}
            strokeWidth="3"
          />
          <Ellipse
            cx="31"
            cy="36"
            fill="#000000"
            opacity="0.4"
            rx="11"
            ry="2"
          />
          <Ellipse
            cx="67"
            cy="36"
            fill="#000000"
            opacity="0.4"
            rx="11"
            ry="2"
          />
          <Rect
            fill="#ffffff"
            height="6"
            opacity="0.5"
            width="22"
            x="20"
            y="52"
          />
          <Rect
            fill="#ffffff"
            height="6"
            opacity="0.5"
            width="22"
            x="56"
            y="52"
          />
        </>
      )

    case 'kiln':
      return (
        <>
          <Rect fill="#5b5853" height="50" rx="5" width="60" x="20" y="15" />
          <Rect fill="#2a2725" height="34" rx="3" width="44" x="28" y="23" />
          <Rect
            fill={glaze}
            height="26"
            opacity="0.92"
            rx="2"
            width="36"
            x="32"
            y="27"
          />
          <Path
            d="M38 53 V44 H45 V53 Z M50 53 V38 H57 V53 Z M61 53 V46 H66 V53 Z"
            fill="#5a2411"
          />
          <Circle cx="74" cy="20" fill="#f3b25f" r="1.8" />
        </>
      )
  }
}

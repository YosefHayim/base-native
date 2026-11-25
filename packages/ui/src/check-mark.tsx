import Svg, { Path } from 'react-native-svg'

import { theme } from './theme'

export function CheckMark() {
  const checkStrokeWidth = 1.5

  return (
    <Svg
      fill="none"
      height={CHECK_MARK_SIZE}
      viewBox="0 0 16 16"
      width={CHECK_MARK_SIZE}
    >
      <Path
        d="M3.2 8.4 6.4 11.6 12.8 4.4"
        stroke={theme.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={checkStrokeWidth}
      />
    </Svg>
  )
}

const CHECK_MARK_SIZE = 16

import Svg, { Rect } from 'react-native-svg'

import { useTheme } from './theme-provider'

export function BrandMark() {
  const theme = useTheme()

  return (
    <Svg fill="none" height={MARK_SIZE} viewBox="0 0 16 16" width={MARK_SIZE}>
      <Rect
        fill={theme.foreground}
        height="14"
        rx="1.5"
        width="4.5"
        x="1"
        y="1"
      />
      <Rect
        fill={theme.foreground}
        height="14"
        rx="1.5"
        width="7.5"
        x="7.5"
        y="1"
      />
    </Svg>
  )
}

const MARK_SIZE = 16

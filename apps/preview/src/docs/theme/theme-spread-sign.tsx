import Svg, { Path } from 'react-native-svg'
import { useDesign } from 'touchmade/design-provider'
import type { ThemeSpread } from 'touchmade/theme-toggle'

interface SpreadSign {
  faint?: string
  clear: string
}

interface ThemeSpreadSignProps {
  spread: ThemeSpread
  size: number
}

const wholeScreen =
  'M6.5 3.5h11a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3Z'

const topOfScreen = 'M3.5 9.5v-3a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v3'
const bottomOfScreen = 'M3.5 14.5v3a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-3'

// Faint is the old theme, clear is what the new one has filled halfway.
const signs: Record<ThemeSpread, SpreadSign> = {
  none: { clear: wholeScreen },
  circle: {
    faint: wholeScreen,
    clear: 'M16 5.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5Z',
  },
  'soft-circle': {
    faint: 'M12 3.500a8.500 8.500 0 1 1 0 17 8.500 8.500 0 0 1 0-17Z',
    clear: 'M12 8.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7Z',
  },
  rings: {
    faint: 'M3.500 5a15.500 15.500 0 0 0 15.500 15.500',
    clear:
      'M18.900 5h.1M14.500 5a4.500 4.500 0 0 0 4.500 4.500M9 5a10 10 0 0 0 10 10',
  },
  'middle-circle': {
    faint: wholeScreen,
    clear: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z',
  },
  rectangle: {
    faint: wholeScreen,
    clear:
      'M9.500 8h5A1.500 1.500 0 0 1 16 9.500v5a1.500 1.500 0 0 1-1.500 1.500h-5A1.500 1.500 0 0 1 8 14.500v-5A1.500 1.500 0 0 1 9.500 8Z',
  },
  diamond: {
    faint: wholeScreen,
    clear: 'M12 7l5 5-5 5-5-5Z',
  },
  iris: {
    faint: 'M12 8.200l3.300 1.900v3.800L12 15.800l-3.300-1.900v-3.800Z',
    clear:
      'M8.700 10.100 15.900 6M12 8.200l7.200 4.200M15.300 10.100v8.300M15.300 13.900 8.100 18M12 15.800l-7.200-4.200M8.700 13.900V5.600',
  },
  rise: {
    faint: topOfScreen,
    clear: `${bottomOfScreen}Z`,
  },
  drop: {
    faint: bottomOfScreen,
    clear: `${topOfScreen}Z`,
  },
  'from-start': {
    faint: 'M14.500 3.500h3a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h-3',
    clear: 'M9.500 3.500h-3a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h3Z',
  },
  'from-end': {
    faint: 'M9.500 3.500h-3a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h3',
    clear: 'M14.500 3.500h3a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h-3Z',
  },
  diagonal: {
    faint: 'M20.500 8.500v9a3 3 0 0 1-3 3h-9',
    clear: 'M15 3.500H6.500a3 3 0 0 0-3 3V15Z',
  },
  corner: {
    faint: 'M3.500 7.500v-1a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h-1',
    clear: 'M3.500 11.500a9 9 0 0 1 9 9h-6a3 3 0 0 1-3-3Z',
  },
  'doors-open': {
    faint:
      'M5.500 3.900a3 3 0 0 0-2 2.600v11a3 3 0 0 0 2 2.600M18.500 3.900a3 3 0 0 1 2 2.600v11a3 3 0 0 1-2 2.600',
    clear: 'M9 3.500h6v17H9Z',
  },
  'doors-close': {
    faint: 'M11.500 3.500h1M11.500 20.500h1',
    clear:
      'M8 3.500H6.500a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3H8ZM16 3.500h1.500a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H16Z',
  },
  split: {
    faint:
      'M3.900 5.500a3 3 0 0 1 2.600-2h11a3 3 0 0 1 2.600 2M3.900 18.500a3 3 0 0 0 2.600 2h11a3 3 0 0 0 2.600-2',
    clear: 'M3.500 9h17v6h-17Z',
  },
  blinds: {
    faint: 'M4 7.500h16M4 13h16M4 18.500h16',
    clear: 'M4 5h16M4 10.500h16M4 16h16',
  },
  comb: {
    faint: 'M15.500 5.500H20M4 9.800h4.500M15.500 14.200H20M4 18.500h4.500',
    clear: 'M4 5.500h7.500M12.500 9.800H20M4 14.200h7.500M12.500 18.500H20',
  },
  stairs: {
    faint: 'M20.500 12v5.500a3 3 0 0 1-3 3H9',
    clear:
      'M20.500 7.500h-5V12h-5v4.500h-7v-10a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3Z',
  },
  tiles: {
    faint: 'M14 17.500h.1M17.500 14h.1M17.500 17.500h.1',
    clear:
      'M4 4h6v6H4ZM13.500 5h4v4h-4ZM5 13.500h4v4H5ZM13.500 13.500h.500v.500h-.500Z',
  },
  checkerboard: {
    faint: 'M15.500 4H20v4.500M4 15.500V20h4.500',
    clear: 'M4 4h8v8H4ZM12 12h8v8h-8Z',
  },
  dots: {
    faint: 'M6 5h.1M12 5h.1M18 5h.1',
    clear:
      'M6 10.500a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM12 10.500a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM18 10.500a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM6 16a2.300 2.300 0 1 1 0 4.600A2.300 2.300 0 0 1 6 16ZM12 16a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600ZM18 16a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600Z',
  },
  clock: {
    faint: 'M17.500 18.500A8.500 8.500 0 1 1 9.100 4',
    clear: 'M12 12V3.500a8.500 8.500 0 0 1 7.400 12.700Z',
  },
  wave: {
    faint: topOfScreen,
    clear:
      'M3.500 13.500c2.800-2.500 5.700-2.500 8.500 0s5.700 2.500 8.500 0v4a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3Z',
  },
  sun: {
    faint: 'M12 4v2.500M4.700 8.200l1.800 1.700M19.300 8.200l-1.800 1.700',
    clear: 'M6 17.500a6 6 0 0 1 12 0M3 17.500h18',
  },
  eclipse: {
    faint: 'M9.200 8.700a5.700 5.700 0 1 0 6.100 6.100',
    clear:
      'M14.800 3.500a5.700 5.700 0 1 1 0 11.400 5.700 5.700 0 0 1 0-11.400Z',
  },
  ink: {
    faint: wholeScreen,
    clear:
      'M15.500 6.500a2.800 2.800 0 1 1 0 5.600 2.800 2.800 0 0 1 0-5.600ZM9 13a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM15.500 16.500h.1',
  },
  fade: {
    clear:
      'M3.500 8V6.500a3 3 0 0 1 3-3H8M16 3.500h1.500a3 3 0 0 1 3 3V8M20.500 16v1.500a3 3 0 0 1-3 3H16M8 20.500H6.500a3 3 0 0 1-3-3V16',
    faint: 'M11 3.500h2M20.500 11v2M13 20.500h-2M3.500 13v-2',
  },
  blur: {
    faint: 'M4 6.500h16M4 17.500h16',
    clear: 'M8 10.200h8M8 13.800h8',
  },
}

export function ThemeSpreadSign({ spread, size }: ThemeSpreadSignProps) {
  const design = useDesign()
  const { faint, clear } = signs[spread]

  return (
    <Svg
      aria-hidden
      fill="none"
      height={size}
      stroke={design.foreground}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
      width={size}
    >
      {faint != null && <Path d={faint} opacity={0.34} />}
      <Path d={clear} />
    </Svg>
  )
}

import { Platform } from 'react-native'

interface ThemeColors {
  background: string
  foreground: string
  primary: string
  primaryForeground: string
  secondary: string
  secondaryForeground: string
  accent: string
  mutedForeground: string
  border: string
  input: string
  switchTrack: string
  ring: string
  focusRing: string
  card: string
  sidebar: string
  scrim: string
  primaryPressed: string
  destructive: string
  destructiveForeground: string
  destructivePressed: string
  secondaryPressed: string
  transparent: string
  codePlain: string
  codeKeyword: string
  codeString: string
  codeComponent: string
  codeName: string
  qrInk: string
  qrPlate: string
}

export type ColorToken = keyof ThemeColors

const COLOR_TOKENS: readonly ColorToken[] = [
  'background',
  'foreground',
  'primary',
  'primaryForeground',
  'secondary',
  'secondaryForeground',
  'accent',
  'mutedForeground',
  'border',
  'input',
  'switchTrack',
  'ring',
  'focusRing',
  'card',
  'sidebar',
  'scrim',
  'primaryPressed',
  'destructive',
  'destructiveForeground',
  'destructivePressed',
  'secondaryPressed',
  'transparent',
  'codePlain',
  'codeKeyword',
  'codeString',
  'codeComponent',
  'codeName',
  'qrInk',
  'qrPlate',
]

const lightColors: ThemeColors = {
  background: '#ffffff',
  foreground: '#000000',
  primary: '#000000',
  primaryForeground: '#fafafa',
  secondary: '#efeff1',
  secondaryForeground: '#171717',
  accent: '#f5f5f5',
  mutedForeground: '#6b6b70',
  border: '#e5e5e5',
  input: '#e5e5e5',
  switchTrack: '#c8c8cd',
  ring: '#a1a1a1',
  focusRing: 'rgba(161, 161, 161, 0.5)',
  card: '#ffffff',
  sidebar: '#fafafa',
  scrim: 'rgba(0, 0, 0, 0.5)',
  primaryPressed: 'rgba(0, 0, 0, 0.8)',
  destructive: '#dc2626',
  destructiveForeground: '#ffffff',
  destructivePressed: '#b91c1c',
  secondaryPressed: '#e0e0e3',
  transparent: 'transparent',
  codePlain: '#000000',
  codeKeyword: '#AF00DB',
  codeString: '#A31515',
  codeComponent: '#267F99',
  codeName: '#001080',
  qrInk: '#000000',
  qrPlate: '#ffffff',
}

const darkColors: ThemeColors = {
  background: '#09090b',
  foreground: '#fafafa',
  primary: '#fafafa',
  primaryForeground: '#18181b',
  secondary: '#27272a',
  secondaryForeground: '#fafafa',
  accent: '#27272a',
  mutedForeground: '#a1a1aa',
  border: '#3f3f46',
  input: '#3f3f46',
  switchTrack: '#52525b',
  ring: '#d4d4d8',
  focusRing: 'rgba(212, 212, 216, 0.45)',
  card: '#09090b',
  sidebar: '#09090b',
  scrim: 'rgba(0, 0, 0, 0.7)',
  primaryPressed: 'rgba(250, 250, 250, 0.85)',
  destructive: '#dc2626',
  destructiveForeground: '#fafafa',
  destructivePressed: '#b91c1c',
  secondaryPressed: '#3f3f46',
  transparent: 'transparent',
  codePlain: '#D4D4D4',
  codeKeyword: '#C586C0',
  codeString: '#CE9178',
  codeComponent: '#4EC9B0',
  codeName: '#9CDCFE',
  qrInk: '#000000',
  qrPlate: '#ffffff',
}

function readColor(token: ColorToken): string {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return `var(--bn-${token})`
  }

  return lightColors[token]
}

function writeColorBlock(colors: ThemeColors): string {
  function writeToken(token: ColorToken) {
    return `--bn-${token}:${colors[token]}`
  }

  const lines = COLOR_TOKENS.map(writeToken)

  return lines.join(';')
}

export function createThemeStyleSheet(): string {
  const lightBlock = writeColorBlock(lightColors)
  const darkBlock = writeColorBlock(darkColors)

  return [
    `[data-theme-scope=light],:root{${lightBlock}}`,
    `[data-theme-scope=dark],:root[data-theme=dark]{${darkBlock}}`,
  ].join('')
}

export const theme = {
  background: readColor('background'),
  foreground: readColor('foreground'),
  primary: readColor('primary'),
  primaryForeground: readColor('primaryForeground'),
  secondary: readColor('secondary'),
  secondaryForeground: readColor('secondaryForeground'),
  accent: readColor('accent'),
  mutedForeground: readColor('mutedForeground'),
  border: readColor('border'),
  input: readColor('input'),
  switchTrack: readColor('switchTrack'),
  ring: readColor('ring'),
  focusRing: readColor('focusRing'),
  card: readColor('card'),
  sidebar: readColor('sidebar'),
  scrim: readColor('scrim'),
  primaryPressed: readColor('primaryPressed'),
  destructive: readColor('destructive'),
  destructiveForeground: readColor('destructiveForeground'),
  destructivePressed: readColor('destructivePressed'),
  secondaryPressed: readColor('secondaryPressed'),
  transparent: readColor('transparent'),
  codePlain: readColor('codePlain'),
  codeKeyword: readColor('codeKeyword'),
  codeString: readColor('codeString'),
  codeComponent: readColor('codeComponent'),
  codeName: readColor('codeName'),
  qrInk: readColor('qrInk'),
  qrPlate: readColor('qrPlate'),
  radiusMedium: 8,
  radiusLarge: 10,
  controlHeightExtraSmall: 24,
  controlHeightSmall: 32,
  controlHeight: 36,
  controlHeightLarge: 40,
  buttonPaddingExtraSmall: 8,
  buttonPaddingSmall: 12,
  buttonPaddingHorizontal: 16,
  buttonPaddingLarge: 24,
  fieldPaddingHorizontal: 12,
  labelSize: 14,
  titleSize: 18,
  pageTitleSize: 30,
  bodySize: 16,
  dialogPadding: 24,
  dialogGap: 16,
  actionGap: 8,
  captionGap: 6,
  dialogMaxWidth: 512,
  switchWidth: 32,
  switchHeight: 18,
  switchThumb: 16,
  switchWidthSmall: 28,
  switchHeightSmall: 16,
  switchThumbSmall: 12,
  switchInset: 2,
  focusRingWidth: 3,
  disabledOpacity: 0.5,
  panelShadow: '0 12px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08)',
  dialogShadow: '0 24px 64px rgba(0, 0, 0, 0.2)',
  sheetShadow: '0 0 48px rgba(0, 0, 0, 0.16)',
  // A picture is viewed on black in both themes, so these do not follow the theme.
  viewerBackground: '#000000',
  viewerInk: '#fafafa',
  viewerControl: '#27272a',
  viewerControlPressed: '#3f3f46',
}

export function readThemeColor(color: ColorToken | string): string {
  const isToken = COLOR_TOKENS.includes(color as ColorToken)

  if (isToken) {
    return theme[color as ColorToken]
  }

  return color
}

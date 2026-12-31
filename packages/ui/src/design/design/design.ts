import { Platform } from 'react-native'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import type { NumberEffect } from '../../motion/moving-number/piece'
import type { AppPlans } from '../../people/avatar/plan-look'
import type { PeopleLook } from '../../people/people-look'
import { pickBrandColors } from '../brand-colors'

// React Native Web understands these, and React Native's own types leave them out.
// They are here because this file is copied with every control that draws.
declare module 'react-native' {
  interface ViewProps {
    dir?: 'ltr' | 'rtl'
    inert?: boolean
  }
}

interface DesignColors {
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
  // The line of an empty checkbox or radio, and the track of a switch that is off.
  emptyControl: string
  // The edge of a checked box, the dot of a radio, a switch that is on and the ring
  // of a slider. It is the primary color, a little darker when that is very pale.
  chosenControl: string
  ring: string
  focusRing: string
  card: string
  sidebar: string
  scrim: string
  primaryPressed: string
  primaryInk: string
  primarySoftForeground: string
  primaryPanel: string
  destructive: string
  // Red words and icons on the page. Red plates use destructive.
  destructiveInk: string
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
  // The sign-in button of Apple. Apple allows only black and white, so these two
  // don't follow the colors of the app.
  applePlate: string
  appleInk: string
}

export type ColorToken = keyof DesignColors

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
  'emptyControl',
  'chosenControl',
  'ring',
  'focusRing',
  'card',
  'sidebar',
  'scrim',
  'primaryPressed',
  'primaryInk',
  'primarySoftForeground',
  'primaryPanel',
  'destructive',
  'destructiveInk',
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
  'applePlate',
  'appleInk',
]

const lightColors: DesignColors = {
  background: '#ffffff',
  foreground: '#000000',
  primary: '#000000',
  primaryForeground: '#fafafa',
  secondary: '#efeff1',
  secondaryForeground: '#171717',
  accent: '#f5f5f5',
  mutedForeground: '#6b6b70',
  border: '#e5e5e5',
  input: '#87878c',
  switchTrack: '#c8c8cd',
  emptyControl: '#87878c',
  chosenControl: '#000000',
  ring: '#a1a1a1',
  focusRing: '#52525b',
  card: '#ffffff',
  sidebar: '#fafafa',
  scrim: 'rgba(0, 0, 0, 0.5)',
  primaryPressed: 'rgba(0, 0, 0, 0.8)',
  primaryInk: '#000000',
  primarySoftForeground: '#e1e1e1',
  primaryPanel: '#191919',
  destructive: '#dc2626',
  destructiveInk: '#c92020',
  destructiveForeground: '#ffffff',
  destructivePressed: '#b91c1c',
  secondaryPressed: '#e0e0e3',
  // Not 'transparent': Android draws text of that color black.
  transparent: '#00000001',
  codePlain: '#000000',
  codeKeyword: '#AF00DB',
  codeString: '#A31515',
  codeComponent: '#267F99',
  codeName: '#001080',
  qrInk: '#000000',
  qrPlate: '#ffffff',
  applePlate: '#000000',
  appleInk: '#ffffff',
}

const darkColors: DesignColors = {
  background: '#09090b',
  foreground: '#fafafa',
  primary: '#fafafa',
  primaryForeground: '#18181b',
  secondary: '#27272a',
  secondaryForeground: '#fafafa',
  accent: '#27272a',
  mutedForeground: '#a1a1aa',
  border: '#3f3f46',
  input: '#74747d',
  switchTrack: '#52525b',
  emptyControl: '#74747d',
  chosenControl: '#fafafa',
  ring: '#d4d4d8',
  focusRing: '#d4d4d8',
  card: '#09090b',
  sidebar: '#09090b',
  scrim: 'rgba(0, 0, 0, 0.7)',
  primaryPressed: 'rgba(250, 250, 250, 0.85)',
  primaryInk: '#fafafa',
  primarySoftForeground: '#2f2f31',
  primaryPanel: '#e3e3e4',
  destructive: '#dc2626',
  destructiveInk: '#f26464',
  destructiveForeground: '#fafafa',
  destructivePressed: '#b91c1c',
  secondaryPressed: '#3f3f46',
  transparent: '#00000001',
  codePlain: '#D4D4D4',
  codeKeyword: '#C586C0',
  codeString: '#CE9178',
  codeComponent: '#4EC9B0',
  codeName: '#9CDCFE',
  qrInk: '#000000',
  qrPlate: '#ffffff',
  applePlate: '#ffffff',
  appleInk: '#000000',
}

const squareCorners = {
  radiusMedium: 0,
  radiusLarge: 0,
  radiusNotice: 0,
  radiusPanel: 0,
  radiusExtraLarge: 0,
}

const softCorners: typeof squareCorners = {
  radiusMedium: 8,
  radiusLarge: 10,
  radiusNotice: 12,
  radiusPanel: 14,
  radiusExtraLarge: 16,
}

const roundCorners: typeof squareCorners = {
  radiusMedium: 14,
  radiusLarge: 18,
  radiusNotice: 20,
  radiusPanel: 24,
  radiusExtraLarge: 28,
}

const compactSizes = {
  controlHeightExtraSmall: 22,
  controlHeightSmall: 28,
  controlHeight: 32,
  controlHeightLarge: 36,
  buttonPaddingExtraSmall: 6,
  buttonPaddingSmall: 10,
  buttonPaddingHorizontal: 12,
  buttonPaddingLarge: 20,
  fieldPaddingHorizontal: 10,
  labelSize: 13,
  titleSize: 16,
  pageTitleSize: 26,
  bodySize: 15,
  dialogPadding: 16,
  dialogGap: 12,
  actionGap: 6,
  captionGap: 4,
}

const regularSizes: typeof compactSizes = {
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
}

const roomySizes: typeof compactSizes = {
  controlHeightExtraSmall: 28,
  controlHeightSmall: 36,
  controlHeight: 44,
  controlHeightLarge: 50,
  buttonPaddingExtraSmall: 10,
  buttonPaddingSmall: 14,
  buttonPaddingHorizontal: 20,
  buttonPaddingLarge: 28,
  fieldPaddingHorizontal: 14,
  labelSize: 16,
  titleSize: 20,
  pageTitleSize: 32,
  bodySize: 17,
  dialogPadding: 28,
  dialogGap: 20,
  actionGap: 10,
  captionGap: 8,
}

const fixedSizes = {
  dialogMaxWidth: 512,
  switchWidth: 32,
  switchHeight: 18,
  switchThumb: 16,
  switchWidthSmall: 28,
  switchHeightSmall: 16,
  switchThumbSmall: 12,
  switchInset: 2,
  focusRingWidth: 2,
  disabledOpacity: 0.5,
  // A picture is viewed on black in light and dark, so these do not follow the design.
  viewerBackground: '#000000',
  viewerInk: '#fafafa',
  viewerControl: '#27272a',
  viewerControlPressed: '#3f3f46',
}

// The smallest side of a place that a finger hits easily, in points. It is the
// same in every design.
export const TOUCH_SIDE = 44

// Written so that it can stand next to another shadow. The word none can't.
const NO_SHADOW = '0 0 0 rgba(0, 0, 0, 0)'

const noShadows = {
  panelShadow: NO_SHADOW,
  dialogShadow: NO_SHADOW,
  sheetShadow: NO_SHADOW,
}

const softShadows: typeof noShadows = {
  panelShadow: '0 12px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08)',
  dialogShadow: '0 24px 64px rgba(0, 0, 0, 0.2)',
  sheetShadow: '0 0 48px rgba(0, 0, 0, 0.16)',
}

const deepShadows: typeof noShadows = {
  panelShadow:
    '0 20px 48px rgba(0, 0, 0, 0.26), 0 4px 12px rgba(0, 0, 0, 0.16)',
  dialogShadow: '0 32px 80px rgba(0, 0, 0, 0.4)',
  sheetShadow: '0 0 72px rgba(0, 0, 0, 0.34)',
}

export type ColorMode = 'light' | 'dark' | 'system'
export type Corners = 'square' | 'soft' | 'round'
export type Density = 'compact' | 'regular' | 'roomy'
export type Shadows = 'none' | 'soft' | 'deep'
export type MotionSpeed = 'calm' | 'normal' | 'quick' | 'off'

// How a choice moves in tabs, choice groups, a switch and a slider, and how
// menus open. Liquid stretches on its way, classic slides as it is.
export type SelectionMotion = 'liquid' | 'classic'

export interface DesignMotion {
  // Null until the app chooses: controls then rise, and an avatar stands still.
  entrance: EntrancePreset | null
  // Null until the app chooses: each number then moves in its usual way.
  numbers: NumberEffect | null
  selection: SelectionMotion
  speed: MotionSpeed
}

// One name for every weight, or a name per weight for a font that has a file for
// each, as on Android before variable fonts.
export type DesignFont = string | FontPerWeight

export interface FontPerWeight {
  regular: string
  medium: string
  semibold: string
  bold: string
}

const usualMotion: DesignMotion = {
  entrance: null,
  numbers: null,
  selection: 'liquid',
  speed: 'normal',
}

export type Design = DesignColors &
  typeof squareCorners &
  typeof compactSizes &
  typeof noShadows &
  typeof fixedSizes & {
    // Null is the font of the phone.
    font: DesignFont | null
    motion: DesignMotion
    // Null until the app chooses: people-default then says which look it is.
    people: PeopleLook | null
    plans: AppPlans
  }

export interface DesignChoices {
  brand?: string
  corners?: Corners
  density?: Density
  font?: DesignFont
  shadows?: Shadows
  motion?: Partial<DesignMotion>
  // How people without a photo are drawn, such as softPeople from people-soft.
  people?: PeopleLook
  // The paid plans of the app and how an avatar shows them.
  plans?: AppPlans
  light?: Partial<DesignColors>
  dark?: Partial<DesignColors>
}

export interface AppDesign {
  // What the app wrote. A design inside this one takes over the rest from it.
  choices: DesignChoices
  light: Design
  dark: Design
  // What the outermost provider shows. On the web its colors are names that the
  // page's style sheet fills in, so a page that is built ahead of time shows the
  // right ones before any code runs.
  page: Design
}

export function createDesign(choices: DesignChoices = {}): AppDesign {
  const {
    brand,
    corners = 'soft',
    density = 'regular',
    font = null,
    shadows = 'soft',
    motion = {},
    people = null,
    plans = {},
    light,
    dark,
  } = choices

  const settings = {
    ...pickCorners(corners),
    ...pickSizes(density),
    ...pickShadows(shadows),
    ...fixedSizes,
    font,
    people,
    plans,
    motion: {
      entrance: motion.entrance ?? usualMotion.entrance,
      numbers: motion.numbers ?? usualMotion.numbers,
      selection: motion.selection ?? usualMotion.selection,
      speed: motion.speed ?? usualMotion.speed,
    },
  }

  const lightDesign = {
    ...lightColors,
    ...readBrandColors(brand, { ...lightColors, ...light }),
    ...followOwnColors(light),
    ...light,
    ...settings,
  }

  const darkDesign = {
    ...darkColors,
    ...readBrandColors(brand, { ...darkColors, ...dark }),
    ...followOwnColors(dark),
    ...dark,
    ...settings,
  }

  if (Platform.OS == 'web') {
    const page = { ...nameWebColors(), ...settings }

    return { choices, light: lightDesign, dark: darkDesign, page }
  }

  return { choices, light: lightDesign, dark: darkDesign, page: lightDesign }
}

const joinedDesigns = new WeakMap<AppDesign, WeakMap<AppDesign, AppDesign>>()

// A design inside another one: what it doesn't say itself, the outer one says.
// The joined design is kept, because the styles of the controls belong to it.
export function joinDesigns(outerDesign: AppDesign, innerDesign: AppDesign) {
  if (Object.keys(outerDesign.choices).length == 0) {
    return innerDesign
  }

  let designsInside = joinedDesigns.get(outerDesign)

  if (designsInside == null) {
    designsInside = new WeakMap()
    joinedDesigns.set(outerDesign, designsInside)
  }

  const keptDesign = designsInside.get(innerDesign)

  if (keptDesign != null) {
    return keptDesign
  }

  const joinedChoices = joinChoices(outerDesign.choices, innerDesign.choices)
  const joinedDesign = createDesign(joinedChoices)

  designsInside.set(innerDesign, joinedDesign)

  return joinedDesign
}

function joinChoices(
  outer: DesignChoices,
  inner: DesignChoices,
): DesignChoices {
  const motion = { ...outer.motion, ...inner.motion }

  // Another brand starts with its own colors, or a button color of the outer
  // design would cover it.
  if (inner.brand != null) {
    const { light, dark, ...outerRest } = outer

    return { ...outerRest, ...inner, motion }
  }

  return {
    ...outer,
    ...inner,
    motion,
    light: { ...outer.light, ...inner.light },
    dark: { ...outer.dark, ...inner.dark },
  }
}

// An app that chose the older color keeps it wherever a newer color took over.
function followOwnColors(own: Partial<DesignColors> = {}) {
  const followers: Partial<DesignColors> = {}

  if (own.switchTrack != null) {
    followers.emptyControl = own.switchTrack
  }

  if (own.primary != null) {
    followers.chosenControl = own.primary
  }

  if (own.ring != null) {
    followers.focusRing = own.ring
  }

  if (own.destructive != null) {
    followers.destructiveInk = own.destructive
  }

  return followers
}

function readBrandColors(brand: string | undefined, colors: DesignColors) {
  if (brand == null) {
    return {}
  }

  return pickBrandColors({
    brand,
    background: colors.background,
    quietSurface: colors.secondary,
  })
}

function pickCorners(corners: Corners) {
  switch (corners) {
    case 'square':
      return squareCorners

    case 'soft':
      return softCorners

    case 'round':
      return roundCorners
  }
}

function pickSizes(density: Density) {
  switch (density) {
    case 'compact':
      return compactSizes

    case 'regular':
      return regularSizes

    case 'roomy':
      return roomySizes
  }
}

function pickShadows(shadows: Shadows) {
  switch (shadows) {
    case 'none':
      return noShadows

    case 'soft':
      return softShadows

    case 'deep':
      return deepShadows
  }
}

function nameWebColors(): DesignColors {
  const webColors = { ...lightColors }

  for (const token of COLOR_TOKENS) {
    // Without a DesignProvider there is no style sheet, and the second value
    // shows, the same light color a phone shows then.
    webColors[token] = `var(--tm-${token}, ${lightColors[token]})`
  }

  return webColors
}

function writeColorBlock(colors: DesignColors): string {
  function writeToken(token: ColorToken) {
    return `--tm-${token}:${colors[token]}`
  }

  const lines = COLOR_TOKENS.map(writeToken)

  return lines.join(';')
}

export const defaultDesign = createDesign()

// The light look, for styles outside a component. It never changes on a phone:
// inside a component, use useDesign.
export const design = defaultDesign.page

// The ring of everything that is reached with the keys, instead of the browser's
// own. With :where every style of an app or a control wins over it.
const KEYBOARD_RING =
  ':where(:focus-visible){outline:2px solid var(--tm-focusRing);outline-offset:2px}'

// Without a color mode the page chooses, with data-theme="dark" on its root.
export function createDesignStyleSheet(
  appDesign: AppDesign = defaultDesign,
  colorMode?: ColorMode,
): string {
  return writeColors(appDesign, colorMode) + KEYBOARD_RING
}

function writeColors(appDesign: AppDesign, colorMode?: ColorMode): string {
  const lightBlock = writeColorBlock(appDesign.light)
  const darkBlock = writeColorBlock(appDesign.dark)
  const scopes = `[data-theme-scope=light]{${lightBlock}}[data-theme-scope=dark]{${darkBlock}}`
  const pageChoice = `:root{${lightBlock}}:root[data-theme=dark]{${darkBlock}}`

  switch (colorMode) {
    case 'light':
      return `:root,:root[data-theme]{${lightBlock}}${scopes}`

    case 'dark':
      return `:root,:root[data-theme]{${darkBlock}}${scopes}`

    case 'system':
      return `${pageChoice}@media (prefers-color-scheme: dark){:root:not([data-theme=light]){${darkBlock}}}${scopes}`

    default:
      return `${pageChoice}${scopes}`
  }
}

// The ring around a field in use. The border of the field is its first pixel. A
// thin edge in the color of the page keeps the ring visible when the field stands
// on the brand color or on red.
export function drawFocusRing(design: Design): string {
  const reach = design.focusRingWidth - 1

  return `0 0 0 ${reach}px ${design.focusRing}, 0 0 0 ${reach + 1}px ${design.background}`
}

export function readDesignColor(
  color: ColorToken | string,
  design: Design,
): string {
  if (COLOR_TOKENS.includes(color as ColorToken)) {
    return design[color as ColorToken]
  }

  return color
}

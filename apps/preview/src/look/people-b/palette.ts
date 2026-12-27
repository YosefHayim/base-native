// Every surface has a few exact tones and nothing in between: what the window
// lights, the surface itself, and what lies in shadow.
export interface Tones {
  light: string
  base: string
  shade: string
  deep: string
}

export type Tone = keyof Tones

export interface Skin {
  base: string
  shade: string
  // What the jaw throws on the neck.
  cast: string
  deep: string
  lip: string
  lipLight: string
}

export const SKINS = {
  porcelain: {
    base: '#f4cfb8',
    shade: '#d99c80',
    cast: '#bd7a5f',
    deep: '#94503b',
    lip: '#b4564c',
    lipLight: '#d98577',
  },
  peach: {
    base: '#ecba97',
    shade: '#c98560',
    cast: '#ab6746',
    deep: '#85452f',
    lip: '#a64a3e',
    lipLight: '#cf7863',
  },
  sand: {
    base: '#f0c79b',
    shade: '#cd9262',
    cast: '#ae7447',
    deep: '#875130',
    lip: '#ab5245',
    lipLight: '#d07f6a',
  },
  honey: {
    base: '#d89e6e',
    shade: '#ac6b42',
    cast: '#8d5230',
    deep: '#683820',
    lip: '#8f4336',
    lipLight: '#bb6a54',
  },
  chestnut: {
    base: '#b27448',
    shade: '#82482a',
    cast: '#67361e',
    deep: '#4a2414',
    lip: '#74352a',
    lipLight: '#a85c49',
  },
  cocoa: {
    base: '#8d5635',
    shade: '#613420',
    cast: '#4a2616',
    deep: '#34180e',
    lip: '#572820',
    lipLight: '#985341',
  },
  espresso: {
    base: '#6e432e',
    shade: '#472719',
    cast: '#341b11',
    deep: '#22100a',
    lip: '#40201a',
    lipLight: '#84493c',
  },
} satisfies Record<string, Skin>

export type SkinName = keyof typeof SKINS

export const HAIR_COLORS = {
  black: {
    light: '#4f484c',
    base: '#2b2629',
    shade: '#1a1518',
    deep: '#120e10',
  },
  darkBrown: {
    light: '#77513b',
    base: '#472e23',
    shade: '#2d1b14',
    deep: '#20120d',
  },
  brown: {
    light: '#a87650',
    base: '#754a30',
    shade: '#4e2f1e',
    deep: '#3a2115',
  },
  copper: {
    light: '#d98f58',
    base: '#ab5b2f',
    shade: '#773a1d',
    deep: '#552712',
  },
  blond: {
    light: '#efd3a0',
    base: '#d0a868',
    shade: '#9d7541',
    deep: '#7a5529',
  },
  grey: {
    light: '#d3d0cc',
    base: '#a5a19d',
    shade: '#76726f',
    deep: '#575351',
  },
  white: {
    light: '#fbf9f5',
    base: '#dedad3',
    shade: '#aeaaa4',
    deep: '#85817c',
  },
} satisfies Record<string, Tones>

export type HairColorName = keyof typeof HAIR_COLORS

export const IRIS_COLORS = {
  dark: '#2f1c14',
  hazel: '#7a5431',
  blue: '#5d7f96',
} satisfies Record<string, string>

export type IrisName = keyof typeof IRIS_COLORS

// Lips without paint on them.
export function paleLips(skin: Skin): Skin {
  return { ...skin, lip: skin.cast }
}

export const CLOTHS = {
  ink: { light: '#4c5158', base: '#33373d', shade: '#212429', deep: '#15171a' },
  navy: {
    light: '#546d8b',
    base: '#38506c',
    shade: '#24364c',
    deep: '#182536',
  },
  linen: {
    light: '#fbf8f1',
    base: '#e8e2d7',
    shade: '#bdb4a6',
    deep: '#968d80',
  },
  clay: {
    light: '#cd8567',
    base: '#ad6143',
    shade: '#7d412a',
    deep: '#5d2c19',
  },
  moss: {
    light: '#a4a78a',
    base: '#7a7e63',
    shade: '#545844',
    deep: '#3c3f30',
  },
  mist: {
    light: '#bccad5',
    base: '#95a8b7',
    shade: '#697d8e',
    deep: '#4a5d6e',
  },
  wine: {
    light: '#8f5560',
    base: '#6b3a45',
    shade: '#48252d',
    deep: '#31171d',
  },
} satisfies Record<string, Tones>

export type ClothName = keyof typeof CLOTHS

// A quiet wall, and the edge of the window's light on it.
export interface Backdrop {
  wall: string
  lit: string
}

export const BACKDROPS: readonly Backdrop[] = [
  { wall: '#c3c7cb', lit: '#dee1e4' },
  { wall: '#cfc9c0', lit: '#e8e4dd' },
  { wall: '#b6bfc7', lit: '#d5dce1' },
  { wall: '#d3c5b9', lit: '#ebe1d7' },
  { wall: '#bebdba', lit: '#dddcd9' },
]

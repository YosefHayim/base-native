export interface SkinTone {
  light: string
  base: string
  shade: string
  lips: string
  ink: string
}

export interface HairTone {
  light: string
  base: string
  dark: string
}

export interface ClothTone {
  light: string
  base: string
  dark: string
}

// From the lightest to the deepest. Each one was mixed warm, so none of them
// turns grey next to a grey interface.
export const SKIN_TONES = {
  porcelain: {
    light: '#fbe9dc',
    base: '#f1d2bd',
    shade: '#d5a088',
    lips: '#c07a70',
    ink: '#3d2822',
  },
  fair: {
    light: '#f7dbc4',
    base: '#e9bf9f',
    shade: '#c68c6a',
    lips: '#b56c5e',
    ink: '#38231c',
  },
  honey: {
    light: '#efc8a3',
    base: '#dcaa80',
    shade: '#b47a54',
    lips: '#a95f4f',
    ink: '#301e17',
  },
  tan: {
    light: '#deab80',
    base: '#c68c61',
    shade: '#99603d',
    lips: '#98503f',
    ink: '#231611',
  },
  brown: {
    light: '#c18a62',
    base: '#a56d48',
    shade: '#78482d',
    lips: '#85443a',
    ink: '#1d110d',
  },
  deep: {
    light: '#9c6847',
    base: '#805035',
    shade: '#58331f',
    lips: '#77413a',
    ink: '#160c09',
  },
  darkest: {
    light: '#7d523d',
    base: '#633f2e',
    shade: '#412619',
    lips: '#6d3d38',
    ink: '#110907',
  },
} satisfies Record<string, SkinTone>

export type SkinName = keyof typeof SKIN_TONES

export const HAIR_TONES = {
  black: { light: '#5d5450', base: '#2b2624', dark: '#0f0d0c' },
  darkBrown: { light: '#84634e', base: '#49342a', dark: '#22160f' },
  chestnut: { light: '#a27c60', base: '#6a4836', dark: '#352218' },
  blond: { light: '#e0cba4', base: '#b39a72', dark: '#6b563a' },
  ginger: { light: '#c78f6a', base: '#955b3e', dark: '#52301f' },
  grey: { light: '#cdcac6', base: '#98938f', dark: '#504c49' },
  white: { light: '#fbfaf8', base: '#dcd8d3', dark: '#89847f' },
} satisfies Record<string, HairTone>

export type HairName = keyof typeof HAIR_TONES

export const CLOTH_TONES = {
  ink: { light: '#4c4e53', base: '#303236', dark: '#17181a' },
  paper: { light: '#ffffff', base: '#f3f1ed', dark: '#a8a49d' },
  stone: { light: '#dedbd5', base: '#c3beb6', dark: '#77726b' },
  slate: { light: '#8290a0', base: '#5f6c7b', dark: '#323b46' },
  clay: { light: '#c08c73', base: '#a26c54', dark: '#5d3727' },
  sand: { light: '#dccbb0', base: '#c5b08f', dark: '#7c6a4d' },
  plum: { light: '#8e7480', base: '#6c5460', dark: '#392932' },
} satisfies Record<string, ClothTone>

export type ClothName = keyof typeof CLOTH_TONES

export interface Ground {
  light: string
  base: string
}

export const GROUNDS: readonly Ground[] = [
  { light: '#f5f4f2', base: '#dddbd7' },
  { light: '#f0f1f2', base: '#d5d8db' },
  { light: '#eae8e5', base: '#cdc9c4' },
  { light: '#e4e5e6', base: '#c3c6c9' },
]

export const EYE_WHITE = '#f8f3ed'

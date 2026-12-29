import type {
  ClothColor,
  EyeColor,
  HairColor,
  PersonBackground,
  Skin,
} from './people-description'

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
  // The pen on this cloth. Light cloth needs a darker line than its own shade.
  ink: string
}

export interface PaperTone {
  light: string
  base: string
}

// Each one was mixed warm, so none of them turns grey next to a grey interface.
export const SKIN_TONES: Record<Skin, SkinTone> = {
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
  ebony: {
    light: '#7d523d',
    base: '#633f2e',
    shade: '#412619',
    lips: '#6d3d38',
    ink: '#110907',
  },
}

export const HAIR_TONES: Record<HairColor, HairTone> = {
  black: { light: '#5d5450', base: '#2b2624', dark: '#0f0d0c' },
  darkBrown: { light: '#84634e', base: '#49342a', dark: '#22160f' },
  brown: { light: '#b08763', base: '#75503a', dark: '#3b2619' },
  red: { light: '#cf9168', base: '#9c5937', dark: '#552e1b' },
  blond: { light: '#ead4a8', base: '#c3a473', dark: '#775d3a' },
  grey: { light: '#cdcac6', base: '#98938f', dark: '#504c49' },
  white: { light: '#fbfaf8', base: '#dcd8d3', dark: '#89847f' },
}

export const EYE_TONES: Record<EyeColor, string> = {
  brown: '#6b4630',
  hazel: '#8a6636',
  green: '#6b7d58',
  blue: '#6b86a0',
}

export const CLOTH_TONES: Record<ClothColor, ClothTone> = {
  ink: { light: '#4c4e53', base: '#303236', dark: '#17181a', ink: '#121315' },
  navy: { light: '#4d6081', base: '#33435e', dark: '#1a2437', ink: '#141c2b' },
  slate: { light: '#8290a0', base: '#5f6c7b', dark: '#323b46', ink: '#2a323c' },
  moss: { light: '#929c85', base: '#6f7a63', dark: '#3d4536', ink: '#31382b' },
  clay: { light: '#c08c73', base: '#a26c54', dark: '#5d3727', ink: '#4b2b1e' },
  wine: { light: '#92606c', base: '#6e414d', dark: '#3a2028', ink: '#2f1920' },
  linen: { light: '#fbf8f2', base: '#ebe5da', dark: '#a49b8b', ink: '#4a4239' },
}

export const PAPER_TONES: Record<PersonBackground, PaperTone> = {
  stone: { light: '#f5f4f2', base: '#d9d6d1' },
  mist: { light: '#f0f2f4', base: '#cbd1d7' },
  sand: { light: '#f6f1e9', base: '#dcd1c1' },
  sage: { light: '#f0f2ed', base: '#cdd2c7' },
}

export const EYE_WHITE = '#f8f3ed'
export const FRAME_COLOR = '#1c1b1b'
export const IRIS_EDGE = '#2a1b14'
export const EARRING_COLOR = '#c9a25e'
export const DAYLIGHT = '#fffaf0'
export const LIGHT = '#ffffff'
export const MOUTH_COLORS = { inside: '#54221f', tongue: '#b0605a' }

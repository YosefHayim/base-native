import type {
  ClothColor,
  EyeColor,
  HairColor as HairColorName,
  PersonBackground,
  Skin,
} from '../people-description'

export interface SkinTone {
  light: string
  base: string
  shade: string
  deep: string
  blush: string
  lip: string
  lipDeep: string
}

export interface HairColor {
  light: string
  base: string
  deep: string
}

export interface Backdrop {
  light: string
  base: string
}

export const SKIN_TONES: Record<Skin, SkinTone> = {
  porcelain: {
    light: '#fff0e4',
    base: '#f7d3bd',
    shade: '#dba48b',
    deep: '#ae6a55',
    blush: '#ec8f7f',
    lip: '#d57f78',
    lipDeep: '#8d413f',
  },
  fair: {
    light: '#ffe5d0',
    base: '#f0c1a0',
    shade: '#cf9170',
    deep: '#a0604a',
    blush: '#e27c66',
    lip: '#cb7267',
    lipDeep: '#843a37',
  },
  honey: {
    light: '#fbd8b8',
    base: '#e6ad85',
    shade: '#bf7a55',
    deep: '#8f4d34',
    blush: '#d9694f',
    lip: '#c4675a',
    lipDeep: '#7c3230',
  },
  tan: {
    light: '#f0c094',
    base: '#d0966a',
    shade: '#a4673f',
    deep: '#75422a',
    blush: '#bd573c',
    lip: '#ad5f4b',
    lipDeep: '#66302a',
  },
  brown: {
    light: '#d8a077',
    base: '#b0754e',
    shade: '#824e33',
    deep: '#573021',
    blush: '#a8472f',
    lip: '#96503f',
    lipDeep: '#4e2520',
  },
  deep: {
    light: '#b98261',
    base: '#8a573d',
    shade: '#5f3828',
    deep: '#3d2119',
    blush: '#8d3b2a',
    lip: '#7f4338',
    lipDeep: '#3a1a17',
  },
  ebony: {
    light: '#96674f',
    base: '#694332',
    shade: '#472b21',
    deep: '#2b1812',
    blush: '#74301f',
    lip: '#6e3b34',
    lipDeep: '#2b1311',
  },
}

export const HAIR_COLORS: Record<HairColorName, HairColor> = {
  black: { light: '#5d5452', base: '#2a2423', deep: '#110e0e' },
  darkBrown: { light: '#94644c', base: '#4d2f24', deep: '#25140f' },
  brown: { light: '#c08a60', base: '#7c4c30', deep: '#432516' },
  red: { light: '#da9259', base: '#a1562f', deep: '#5e2b16' },
  blond: { light: '#f6deaf', base: '#d2a566', deep: '#936a38' },
  grey: { light: '#e3dfdb', base: '#a29d99', deep: '#65605d' },
  white: { light: '#ffffff', base: '#dedad5', deep: '#a39d97' },
}

export const EYE_COLORS: Record<EyeColor, string> = {
  brown: '#4a2f20',
  hazel: '#7a5230',
  green: '#5c6b4c',
  blue: '#54728a',
}

export const CLOTH_COLORS: Record<ClothColor, string> = {
  ink: '#3a3f46',
  navy: '#2f3f57',
  slate: '#5d7185',
  moss: '#7b8878',
  clay: '#a5694e',
  wine: '#775662',
  linen: '#d9cdb9',
}

export const BACKDROPS: Record<PersonBackground, Backdrop> = {
  stone: { light: '#f4f2ef', base: '#d3cec8' },
  mist: { light: '#eff1f3', base: '#c8cdd3' },
  sand: { light: '#f5efe7', base: '#d8ccbd' },
  sage: { light: '#eeefea', base: '#c8ccc3' },
}

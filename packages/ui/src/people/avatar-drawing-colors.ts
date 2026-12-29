import { pickTrait } from './avatar-traits'

// The colors of one drawing. Ground lies behind, main and second carry the
// large shapes, ink draws the lines and light is for the brightest spots.
export interface AvatarColors {
  ground: string
  main: string
  second: string
  ink: string
  light: string
}

export function pickAvatarColors(personName: string): AvatarColors {
  const setNumber = pickTrait({
    personName,
    trait: 'color',
    choiceCount: COLOR_SETS.length,
  })
  const colorSet = COLOR_SETS[setNumber] ?? FIRST_COLOR_SET

  return { ...colorSet, ink: '#26272b', light: '#fdfcf9' }
}

const FIRST_COLOR_SET = {
  ground: '#d9e2e8',
  main: '#7f9bab',
  second: '#e2b48c',
}

const COLOR_SETS = [
  FIRST_COLOR_SET,
  { ground: '#e6e0d4', main: '#c08a5f', second: '#6f8a86' },
  { ground: '#dde5d8', main: '#7d9a76', second: '#e3c27c' },
  { ground: '#eadcd8', main: '#c4796b', second: '#7a8ba6' },
  { ground: '#e1deea', main: '#8d82b0', second: '#e0a98f' },
  { ground: '#efe4c9', main: '#d6a64b', second: '#8a6f63' },
  { ground: '#d6e5e4', main: '#5f9a98', second: '#e4a07e' },
  { ground: '#e4e4e3', main: '#5e6672', second: '#c9b28a' },
]

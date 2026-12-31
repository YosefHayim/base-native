import { readContrast } from '../../design/brand-colors'

export const planShapes = ['gem', 'star', 'crown', 'bolt'] as const

export type PlanShape = (typeof planShapes)[number]

interface PlanFacet {
  path: string
  light: 'bright' | 'shade'
  strength: number
}

interface PlanDrawing {
  color: string
  outline: string
  // Filled during a trial, while the upper half is still empty.
  lowerHalf: string
  // Cut like a stone, with the light from the upper left.
  facets: readonly PlanFacet[]
}

// Each on a square of 24. The outline alone tells one plan from another, so
// nobody needs its color. None of them is a check: people read that as
// "this person is verified".
export const planDrawings: Readonly<Record<PlanShape, PlanDrawing>> = {
  gem: {
    color: '#6d4fe6',
    outline: 'M6 2H18L24 9.5L12 23L0 9.5Z',
    lowerHalf: 'M0 9.5H24L12 23Z',
    facets: [
      { path: 'M6 2H12L7.5 9.5H0Z', light: 'bright', strength: 0.3 },
      { path: 'M12 2L16.5 9.5H7.5Z', light: 'bright', strength: 0.55 },
      { path: 'M12 2H18L24 9.5H16.5Z', light: 'bright', strength: 0.16 },
      { path: 'M0 9.5H7.5L12 23Z', light: 'bright', strength: 0.12 },
      { path: 'M16.5 9.5H24L12 23Z', light: 'shade', strength: 0.24 },
    ],
  },
  star: {
    color: '#2563eb',
    outline: 'M12 0L15.8 8.2L24 12L15.8 15.8L12 24L8.2 15.8L0 12L8.2 8.2Z',
    lowerHalf: 'M0 12H24L15.8 15.8L12 24L8.2 15.8Z',
    facets: [
      { path: 'M12 0V12L8.2 8.2Z', light: 'bright', strength: 0.55 },
      { path: 'M12 0L15.8 8.2L12 12Z', light: 'bright', strength: 0.12 },
      { path: 'M0 12L8.2 8.2L12 12Z', light: 'bright', strength: 0.4 },
      { path: 'M0 12H12L8.2 15.8Z', light: 'shade', strength: 0.1 },
      { path: 'M12 12L15.8 8.2L24 12Z', light: 'bright', strength: 0.22 },
      { path: 'M12 12H24L15.8 15.8Z', light: 'shade', strength: 0.24 },
      { path: 'M12 12L15.8 15.8L12 24Z', light: 'shade', strength: 0.24 },
    ],
  },
  crown: {
    color: '#c4841a',
    outline: 'M1 5L7 11L12 2L17 11L23 5L21 21H3Z',
    lowerHalf: 'M2 13H22L21 21H3Z',
    facets: [
      { path: 'M12 2V16H2.4L7 11Z', light: 'bright', strength: 0.4 },
      { path: 'M1 5L7 11L2.4 16Z', light: 'bright', strength: 0.55 },
      { path: 'M17 11L23 5L21.6 16Z', light: 'shade', strength: 0.14 },
      { path: 'M2.4 16H21.6L21 21H3Z', light: 'shade', strength: 0.22 },
    ],
  },
  bolt: {
    color: '#0b7f8a',
    outline: 'M15 0L3 14H10.5L8.5 24L21 9.5H13.5Z',
    lowerHalf: 'M4.7 12H18.8L8.5 24L10.5 14H3Z',
    facets: [
      { path: 'M15 0L3 14H8L13.5 9.5Z', light: 'bright', strength: 0.5 },
      { path: 'M13.5 9.5L8 14H10.5L21 9.5Z', light: 'bright', strength: 0.18 },
      { path: 'M21 9.5L8.5 24L10.5 14Z', light: 'shade', strength: 0.22 },
    ],
  },
}

const READABLE_CONTRAST = 4.5

// The color of the word, and of the cut end of the label behind it.
const LIGHT_INK = { ink: '#ffffff', facet: 'rgba(0, 0, 0, 0.18)' }
const DARK_INK = { ink: '#18181b', facet: 'rgba(255, 255, 255, 0.24)' }

// An app may choose any color for a plan, and the word on it stays readable.
export function pickReadableInk(planColor: string) {
  if (readContrast(LIGHT_INK.ink, planColor) >= READABLE_CONTRAST) {
    return LIGHT_INK
  }

  return DARK_INK
}

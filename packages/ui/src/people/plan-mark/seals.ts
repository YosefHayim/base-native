import type { PlanPattern } from '../avatar/plan-look'

interface PlanSeal {
  outline: string
  // Filled during a trial, while the upper half is still empty.
  lowerHalf: string
  engraving: string
}

// Small plates like the punched signs in silver, on a square of 24. The outline
// alone tells one plan from another, so nobody needs its color. None of them is
// a check: people read that as "this person is verified".
export const planSeals: Readonly<Record<PlanPattern, PlanSeal>> = {
  rays: {
    outline: 'M3 22.5V10.5A9 9 0 0 1 21 10.5V22.5Z',
    lowerHalf: 'M3 12.5H21V22.5H3Z',
    engraving: 'M12 18.5V6.5M8.5 18.5L6.5 11M15.5 18.5L17.5 11',
  },
  lines: {
    outline: 'M7 1.5H17L22.5 7V17L17 22.5H7L1.5 17V7Z',
    lowerHalf: 'M1.5 12H22.5V17L17 22.5H7L1.5 17Z',
    engraving: 'M6 13.5L13.5 6M10.5 18L18 10.5',
  },
  waves: {
    outline:
      'M12 0.8C17.5 0.8 20.5 5.5 20.5 12S17.5 23.2 12 23.2S3.5 18.5 3.5 12S6.5 0.8 12 0.8Z',
    lowerHalf: 'M3.5 12H20.5C20.5 18.5 17.5 23.2 12 23.2S3.5 18.5 3.5 12Z',
    engraving:
      'M7 10C8.7 6.8 10.3 6.8 12 10S15.3 13.2 17 10M7 15.5C8.7 12.3 10.3 12.3 12 15.5S15.3 18.7 17 15.5',
  },
  marks: {
    outline:
      'M6 1.5H18A4.5 4.5 0 0 0 22.5 6V18A4.5 4.5 0 0 0 18 22.5H6A4.5 4.5 0 0 0 1.5 18V6A4.5 4.5 0 0 0 6 1.5Z',
    lowerHalf: 'M1.5 12H22.5V18A4.5 4.5 0 0 0 18 22.5H6A4.5 4.5 0 0 0 1.5 18Z',
    engraving: 'M8 7.5H16V16.5H8Z',
  },
}

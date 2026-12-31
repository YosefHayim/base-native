import { readContrast } from '../../design/brand-colors'
import type { PlanPattern } from '../people-look'

// The usual color of each plan. Deep and quiet, and away from the red, green
// and gold of a card table. Each can be seen on white and on black.
export const planColors: Readonly<Record<PlanPattern, string>> = {
  rays: '#56677f',
  lines: '#3f57c0',
  waves: '#1c7a8a',
  marks: '#7d5296',
}

const READABLE_CONTRAST = 4.5
export const LIGHT_INK = '#ffffff'
const DARK_INK = '#18181b'

// An app may choose any color for a plan, and what is written on it stays
// readable.
export function pickReadableInk(planColor: string) {
  if (readContrast(LIGHT_INK, planColor) >= READABLE_CONTRAST) {
    return LIGHT_INK
  }

  return DARK_INK
}

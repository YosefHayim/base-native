import type { Design } from '../../design/design/design'
import { mixColors } from '../../design/mix-colors'
import { LIGHT_INK, pickReadableInk } from '../avatar/plan-colors'
import type { PlanDrawingProps, PlanPattern } from '../people-look'

// Deep and cool with a pale metal edge, so nothing looks like a card table.
const ENAMELS: Readonly<Record<PlanPattern, string>> = {
  rays: '#36455a',
  lines: '#1c2f86',
  waves: '#0d5a69',
  marks: '#5a3570',
}

const PALE_METAL = '#e3e8f0'
const DULL_METAL = '#8f9bb0'

// A trial is the engraving without the enamel, and an ended plan an empty line.
export function paintDisc(
  { state, pattern, color }: PlanDrawingProps,
  design: Design,
) {
  const enamel = color ?? ENAMELS[pattern]
  const metalOfTrial = mixColors({ from: enamel, to: DULL_METAL, share: 0.45 })

  switch (state) {
    case 'active':
    case 'team':
      return {
        enamel,
        litEnamel: mixColors({ from: enamel, to: '#ffffff', share: 0.2 }),
        edge: PALE_METAL,
        engraving: pickEngraving(enamel),
        word: pickReadableInk(enamel),
      }

    case 'trial':
      return {
        enamel: design.background,
        litEnamel: design.background,
        edge: metalOfTrial,
        engraving: metalOfTrial,
        word: design.foreground,
      }

    case 'paymentFailed':
      return {
        enamel: design.destructive,
        litEnamel: design.destructive,
        edge: PALE_METAL,
        engraving: undefined,
        word: design.destructiveForeground,
      }

    case 'ended':
      return {
        enamel: design.background,
        litEnamel: design.background,
        edge: design.mutedForeground,
        engraving: undefined,
        word: design.mutedForeground,
      }
  }
}

// Pale lines would vanish in a light color of the app, and with them what tells
// one plan from another.
function pickEngraving(enamel: string) {
  const ink = pickReadableInk(enamel)

  if (ink == LIGHT_INK) {
    return PALE_METAL
  }

  return ink
}

import { FULL_TURN_DEGREES } from '../motion/angles'
import { pickTrait } from './avatar-traits'

export const backForms = [
  'disc',
  'halfDisc',
  'quarterDisc',
  'arch',
  'leaf',
  'sheet',
  'block',
] as const

export const frontForms = [
  'disc',
  'halfDisc',
  'quarterDisc',
  'leaf',
  'ring',
] as const

const FRONT_SIZES = [0.86, 1.06]

const DIRECTION_COUNT = 8
const BACK_TURN_COUNT = 8
// Small forms stand upright or on their side. Tilted, they looked dropped.
const FRONT_TURN_COUNT = 4
const PAPER_COUNT = 3

export function readFormsChoices(personName: string) {
  function choose(trait: string, choiceCount: number) {
    return pickTrait({ personName, trait, choiceCount })
  }

  const backStep = choose('forms back turn', BACK_TURN_COUNT)
  const frontStep = choose('forms front turn', FRONT_TURN_COUNT)

  return {
    paperNumber: choose('forms paper', PAPER_COUNT),
    backForm: backForms[choose('forms back', backForms.length)] ?? 'disc',
    frontForm: frontForms[choose('forms front', frontForms.length)] ?? 'disc',
    frontSize: FRONT_SIZES[choose('forms size', FRONT_SIZES.length)] ?? 1,
    direction: choose('forms direction', DIRECTION_COUNT) / DIRECTION_COUNT,
    backTurn: (backStep * FULL_TURN_DEGREES) / BACK_TURN_COUNT,
    frontTurn: (frontStep * FULL_TURN_DEGREES) / FRONT_TURN_COUNT,
  }
}

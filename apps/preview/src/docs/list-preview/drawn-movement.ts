import type { PlayStep } from './play-steps'

// Parts that change something in place when somebody presses them, the
// clearest ones first.
const PARTS_TO_PRESS = [
  '[role=switch]',
  '[role=tab][aria-selected=false]',
  '[role=radio][aria-checked=false]',
  '[role=checkbox]',
  ':is(button,[role=button],[role=combobox])[aria-expanded=false]',
  ':is(button,[role=button]):not([aria-disabled=true],:disabled)',
]

const TURN_A_SLIDER: readonly PlayStep[] = [
  { wait: 600 },
  { pushSlider: 0, key: 'ArrowRight', times: 9 },
  { wait: 900 },
  { pushSlider: 0, key: 'ArrowLeft', times: 9 },
  { wait: 900 },
]

const READ_A_SCREEN: readonly PlayStep[] = [
  { wait: 1100 },
  { scrollTo: 260 },
  { wait: 1900 },
  { scrollTo: 0 },
  { wait: 1400 },
]

// Most components need no steps of their own: what they are made of tells what
// somebody would do with them. No steps at all mean that the component moves
// by itself or stands still.
export function readDrawnMovement(
  name: string,
  piece: HTMLElement,
): readonly PlayStep[] {
  // The first button of a screen often leads away from it.
  if (name.endsWith('-screen')) {
    return READ_A_SCREEN
  }

  if (piece.querySelector('[role=slider]') != null) {
    return TURN_A_SLIDER
  }

  const part = PARTS_TO_PRESS.find(function isDrawn(selector) {
    return piece.querySelector(selector) != null
  })

  if (part == null) {
    return []
  }

  return [
    { wait: 900 },
    { pressPart: part },
    { wait: 1700 },
    { pressPart: part },
    { wait: 1700 },
  ]
}

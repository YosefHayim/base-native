// Sizes that both the stage and the script of a built page work with. See
// early-fit.web.tsx.

// The room that a built page is drawn for, before its window is known.
export const GUESSED_ROOM = { width: 1000, height: 560 }

// Air above and below what stands on the stage by itself.
export const FILLED_PART = 0.9

// The header, the words above the component and the two bars below it.
export const HEIGHT_AROUND_ROOM = 354
export const LOWEST_ROOM = 440

// How far a free component may grow and shrink beside the words of the page.
export const MOST_TIMES_FREE = 1.2
export const LEAST_TIMES_FREE = 0.8

// Some screens bring a switch of their own above the phone, so they step back.
export const LEAST_TIMES_ON_PHONE = 0.7

// A piece that is more than twice as tall as its room keeps its size.
export const SMALLEST_HELPFUL_TIMES = 0.5

const SWITCH_HEIGHT = 50
const GAP_BELOW_SWITCH = 14
const HINT_HEIGHT = 40
const GAP_ABOVE_HINT = 32

export const phoneRoom = {
  switchHeight: SWITCH_HEIGHT,
  gapBelowSwitch: GAP_BELOW_SWITCH,
  hintHeight: HINT_HEIGHT,
  gapAboveHint: GAP_ABOVE_HINT,
  // Where the phones begin, and the shadow below them.
  phonesTop: SWITCH_HEIGHT + GAP_BELOW_SWITCH,
  shadowHeight: 16,
  // How far that shadow can be seen.
  seenShadowHeight: 80,
  betweenSlots: 8,
  heightAroundPhones:
    SWITCH_HEIGHT + GAP_BELOW_SWITCH + HINT_HEIGHT + GAP_ABOVE_HINT,
}

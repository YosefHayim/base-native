// On a phone the stage stays at the top of the window, and the tabs under it.
export const STAGE_HEIGHT_ON_PHONE = 'clamp(300px, 47vh, 480px)'

// A phone on its side. A stage that stays would leave no room for the choices.
export const LOWEST_WINDOW_FOR_BOTH = 520

const TABS_WITH_AIR = 60
const highestRollingWindow = LOWEST_WINDOW_FOR_BOTH - 1

// The browser scrolls to what the keyboard reaches, and doesn't know that the
// stage lies over it.
export const stickyStageRules = [
  `#narrow-bench :is(#design-choices,#design-shelf) *{scroll-margin-top:calc(${STAGE_HEIGHT_ON_PHONE} + ${TABS_WITH_AIR}px)}`,
  `@media (max-height: ${highestRollingWindow}px){#narrow-bench :is(#design-choices,#design-shelf) *{scroll-margin-top:${TABS_WITH_AIR}px}}`,
]

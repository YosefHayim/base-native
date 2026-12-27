const PAGE_IN_MOTION = ':active-view-transition'

// Older browsers don't know this question and would stop the page with an error.
export function isPageEffectPlaying(): boolean {
  if (CSS.supports(`selector(${PAGE_IN_MOTION})`) == false) {
    return false
  }

  return document.documentElement.matches(PAGE_IN_MOTION)
}

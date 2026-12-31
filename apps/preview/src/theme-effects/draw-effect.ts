import {
  drawThemeSpread,
  type SpreadMoment,
  type SpreadPicture,
} from 'touchmade/parts/theme-spreads'
import type { ThemeSpread } from 'touchmade/theme-toggle'
import {
  describeNewPage,
  describeOldPage,
} from 'touchmade-source/theme/theme-spread-looks'

import type { EffectMoment } from './loop'
import { placeToggle, READING_SCREEN } from './reading-screen-size'

interface ThemePages {
  light: HTMLElement
  dark: HTMLElement
}

interface EffectDrawing {
  pages: ThemePages
  spread: ThemeSpread
  moment: EffectMoment
  isRightToLeft: boolean
}

export function drawEffect({
  pages,
  spread,
  moment,
  isRightToLeft,
}: EffectDrawing) {
  const isGettingDark = moment.newTheme == 'dark'

  const picture = drawPicture(spread, {
    ...READING_SCREEN,
    ...placeToggle(isRightToLeft),
    isRightToLeft,
    isGettingDark,
    progress: moment.progress,
  })

  const newLook = { ...PLAIN, ...describeNewPage(picture), zIndex: 1 }
  const oldLook = { ...PLAIN, ...describeOldPage(picture), zIndex: 0 }

  // Otherwise a thin line of the old theme shines through at the round corners.
  if (moment.progress == 1) {
    oldLook.visibility = 'hidden'
  }

  if (isGettingDark) {
    Object.assign(pages.dark.style, newLook)
    Object.assign(pages.light.style, oldLook)
  } else {
    Object.assign(pages.light.style, newLook)
    Object.assign(pages.dark.style, oldLook)
  }
}

// Without an effect the new theme is simply there.
function drawPicture(spread: ThemeSpread, moment: SpreadMoment): SpreadPicture {
  if (spread == 'none') {
    return { kind: 'veil', opacity: 1, blur: 0 }
  }

  return drawThemeSpread(spread, moment)
}

// Takes away what the box drew when its themes had the other order.
const PLAIN = {
  clipPath: 'none',
  maskImage: 'none',
  filter: 'none',
  scale: 1,
  visibility: 'visible',
}

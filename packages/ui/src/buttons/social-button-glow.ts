// The light that a waiting button throws on the page around it.
export interface SocialButtonGlow {
  // From 0, nothing, to 1, the full color of the logo.
  opacity?: number | undefined
  // How far the light fades out. With 0 it ends in a sharp edge.
  blur?: number | undefined
  // How far the light reaches at full strength, before it starts to fade.
  spread?: number | undefined
}

// What an app may ask for. The word none turns off all light, also the light
// behind the check mark.
export type AskedGlow = 'none' | SocialButtonGlow

export interface ShownGlow {
  opacity: number
  blur: number
  spread: number
}

interface GlowAmount {
  asked: number | undefined
  usual: number
  most: number
}

// Every loading effect has a usual glow of its own, and the app changes only
// what it names. Null when no light would be seen.
export function pickShownGlow(
  askedGlow: AskedGlow,
  usualGlow: ShownGlow,
): ShownGlow | null {
  if (askedGlow == 'none') {
    return null
  }

  const shownGlow = {
    opacity: pickAmount({
      asked: askedGlow.opacity,
      usual: usualGlow.opacity,
      most: 1,
    }),
    blur: pickAmount({
      asked: askedGlow.blur,
      usual: usualGlow.blur,
      most: LONGEST_GLOW,
    }),
    spread: pickAmount({
      asked: askedGlow.spread,
      usual: usualGlow.spread,
      most: LONGEST_GLOW,
    }),
  }

  const reach = shownGlow.blur + shownGlow.spread

  if (shownGlow.opacity == 0 || reach == 0) {
    return null
  }

  return shownGlow
}

function pickAmount({ asked, usual, most }: GlowAmount): number {
  if (asked == null || Number.isNaN(asked)) {
    return usual
  }

  return Math.min(most, Math.max(0, asked))
}

// Together about as far as the button is high. More would cover its neighbors.
const LONGEST_GLOW = 24

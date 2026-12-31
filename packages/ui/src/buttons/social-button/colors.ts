import type { Design } from '../design/design'
import { readBrandIconDefinition } from '../icons/brand-icon-registry'
import type { LoadingPaint } from './social-button-light'
import { readBrandLights } from './social-button-lights'
import type { SocialPlatform } from './social-button-platforms'

export type SocialButtonVariant = 'brand' | 'color' | 'gray'

interface SocialLook {
  platform: SocialPlatform
  variant: SocialButtonVariant
  design: Design
}

interface SocialColors {
  plate: string
  border: string
  ink: string
  // Null keeps the colors of the company.
  logo: string | null
}

type PlateColor = 'company' | 'ink' | 'white'

// Where a company's plate and logo come from, so that no logo is ever painted in
// a color its company doesn't allow:
// https://developers.google.com/identity/branding-guidelines
// https://learn.microsoft.com/entra/identity-platform/howto-add-branding-in-apps
// https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple
export function pickSocialColors(look: SocialLook): SocialColors {
  const { platform, variant, design } = look

  if (platform == 'apple') {
    return pickAppleColors(variant, design)
  }

  switch (variant) {
    case 'brand':
      return pickBrandColors(platform, design)

    case 'color':
      return {
        plate: design.background,
        border: design.border,
        ink: design.foreground,
        logo: null,
      }

    case 'gray':
      return {
        plate: design.secondary,
        border: design.secondary,
        ink: design.foreground,
        logo: pickOneColorLogo(platform, design.foreground),
      }
  }
}

// Apple refuses apps that paint its button in another color. Its black button
// isn't for a dark page, and its white one, with a line, may stand on both.
function pickAppleColors(
  variant: SocialButtonVariant,
  design: Design,
): SocialColors {
  switch (variant) {
    case 'brand':
      return {
        plate: design.applePlate,
        border: design.applePlate,
        ink: design.appleInk,
        logo: design.appleInk,
      }

    case 'color':
    case 'gray':
      return {
        plate: WHITE,
        border: design.border,
        ink: BLACK,
        logo: BLACK,
      }
  }
}

function pickBrandColors(
  platform: SocialPlatform,
  design: Design,
): SocialColors {
  switch (pickPlateColor(platform)) {
    case 'white':
      return {
        plate: WHITE,
        border: GOOGLE_LINE,
        ink: GOOGLE_INK,
        logo: null,
      }

    case 'ink':
      return {
        plate: design.foreground,
        border: design.foreground,
        ink: design.background,
        logo: design.background,
      }

    case 'company': {
      const { color } = readBrandIconDefinition(platform)

      return { plate: color, border: color, ink: WHITE, logo: WHITE }
    }
  }
}

// Google and Microsoft allow their logo only in its own colors.
function pickOneColorLogo(
  platform: SocialPlatform,
  color: string,
): string | null {
  if (platform == 'google' || platform == 'microsoft') {
    return null
  }

  return color
}

function pickPlateColor(platform: SocialPlatform): PlateColor {
  switch (platform) {
    case 'google':
    case 'microsoft':
      return 'white'

    case 'apple':
    case 'twitter':
    case 'figma':
    case 'github':
    case 'slack':
    case 'notion':
    case 'amazon':
    case 'tiktok':
      return 'ink'

    case 'facebook':
    case 'dribble':
    case 'discord':
    case 'linkedin':
    case 'gitlab':
    case 'twitch':
    case 'spotify':
    case 'dropbox':
    case 'reddit':
    case 'line':
    case 'zoom':
      return 'company'
  }
}

export function pickLoadingPaint(look: SocialLook): LoadingPaint {
  const { platform, variant } = look
  const { plate, border, ink } = pickSocialColors(look)

  // On a colorful plate only white can be seen, and black keeps white words readable.
  if (variant == 'brand' && pickPlateColor(platform) == 'company') {
    return { plate, border, ink, shade: BLACK, accent: WHITE, lights: [WHITE] }
  }

  const lights = readBrandLights(platform) ?? [ink]
  const [accent] = lights

  return { plate, border, ink, shade: ink, accent, lights }
}

const WHITE = '#ffffff'
const BLACK = '#000000'

// The line and the words of Google's own light button.
const GOOGLE_LINE = '#747775'
const GOOGLE_INK = '#1f1f1f'

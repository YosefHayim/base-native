import type { Design } from '../design/design'
import type { SocialPlatform } from './social-button-platforms'

interface SocialSizeChoice {
  platform: SocialPlatform
  height: number
  design: Design
}

interface SocialSizes {
  title: number
  spaceAfterWords: number
  // Of a button with words.
  smallestWidth: number
}

// Apple's title grows with the button. Google asks for 14 in a button of 40, so
// one size for all of them would break the rule of one of the two:
// https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple
// https://developers.google.com/identity/branding-guidelines
export function pickSocialSizes(choice: SocialSizeChoice): SocialSizes {
  const { platform, height, design } = choice

  if (platform == 'apple') {
    return {
      title: height * APPLE_TITLE_SHARE,
      spaceAfterWords: APPLE_SPACE_AFTER_WORDS,
      smallestWidth: APPLE_SMALLEST_WIDTH,
    }
  }

  return {
    title: design.labelSize,
    spaceAfterWords: design.buttonPaddingHorizontal,
    smallestWidth: height,
  }
}

const APPLE_TITLE_SHARE = 0.43
const APPLE_SMALLEST_WIDTH = 140

// Apple asks for 8% of the width, and this is enough up to a width of 300.
const APPLE_SPACE_AFTER_WORDS = 24

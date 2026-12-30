import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  SocialButtonLogo,
  SocialButtonPlate,
  type SocialButtonProps,
  SocialButtonTitle,
} from './social-button-parts'

export type { SocialButtonVariant } from './social-button-colors'
export type { SocialButtonGlow } from './social-button-glow'
export type {
  SocialButtonLoadingEffect,
  SocialButtonSize,
  SocialButtonStatus,
} from './social-button-parts'
export {
  listSocialPlatforms,
  type SocialPlatform,
} from './social-button-platforms'

// The logo has a place of its own at the start, and the words begin beside it. So under each other, all logos stand on one line and all words on another.
export function SocialButton(settings: SocialButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const heights = { md: design.controlHeight, lg: design.controlHeightLarge }

  return (
    <SocialButtonPlate
      {...settings}
      heights={heights}
      measures={MEASURES}
      placeStyle={styles.place}
      plateStyle={styles.plate}
      pressedStyle={styles.pressed}
      disabledStyle={styles.disabled}
    >
      <SocialButtonLogo
        style={styles.logoSquare}
        besideWordsStyle={styles.logoColumn}
      />
      <SocialButtonTitle />
    </SocialButtonPlate>
  )
}

const LOGO_SIDE = 20
const LINE_WIDTH = 1

// Google's own numbers: https://developers.google.com/identity/branding-guidelines
const SPACE_BEFORE_LOGO = 12
const SPACE_AFTER_LOGO = 10

const MEASURES = {
  lineWidth: LINE_WIDTH,
  logoSide: LOGO_SIDE,
  spaceBeforeLogo: SPACE_BEFORE_LOGO,
  spaceAfterLogo: SPACE_AFTER_LOGO,
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    place: {
      maxWidth: '100%',
    },
    plate: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: LINE_WIDTH,
      borderRadius: design.radiusMedium,
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    logoSquare: {
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoColumn: {
      width: 'auto',
      paddingStart: SPACE_BEFORE_LOGO - LINE_WIDTH,
      paddingEnd: SPACE_AFTER_LOGO,
    },
  })

  return styles
}

prepareStyles(createStyles)

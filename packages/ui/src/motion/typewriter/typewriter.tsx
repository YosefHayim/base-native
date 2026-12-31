import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { TypedText, type TypewriterProps } from './typewriter-parts'

export type { TypewriterSize, TypewriterVariant } from './typewriter-parts'
export {
  countShownLetters,
  isLastStep,
  moveOn,
  typeFor,
} from './typewriter-steps'

export function Typewriter({
  size = 'md',
  variant = 'default',
  style,
  ...settings
}: TypewriterProps) {
  const styles = useStyles(createStyles)
  const letters = {
    sm: styles.lettersSmall,
    md: styles.lettersMedium,
    lg: styles.lettersLarge,
  }
  const inks = {
    default: styles.defaultInk,
    muted: styles.mutedInk,
  }

  return (
    <TypedText
      {...settings}
      caretStyle={styles.caret}
      lettersStyle={[letters[size], inks[variant]]}
      lineInOnePlaceStyle={styles.lineInOnePlace}
      linesStyle={[styles.lines, settings.loop && styles.linesInOnePlace]}
      spokenStyle={styles.spokenFrame}
      style={[styles.frame, style]}
      untypedStyle={styles.untypedLetters}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    lines: {
      gap: design.actionGap,
      userSelect: 'none',
    },
    // While looping, the lines take turns in one place.
    linesInOnePlace: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 0,
    },
    // Every line lies on the one before, so the highest one makes the space.
    lineInOnePlace: {
      width: '100%',
      flexShrink: 0,
      marginEnd: '-100%',
    },
    spokenFrame: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
    },
    lettersSmall: {
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.5,
    },
    lettersMedium: {
      fontSize: design.bodySize,
      lineHeight: design.bodySize * 1.5,
    },
    lettersLarge: {
      fontSize: design.pageTitleSize,
      fontWeight: '600',
      letterSpacing: -0.6,
      lineHeight: design.pageTitleSize * 1.25,
    },
    defaultInk: {
      color: design.foreground,
    },
    mutedInk: {
      color: design.mutedForeground,
    },
    untypedLetters: {
      color: design.transparent,
    },
    // The thin line that blinks.
    caret: {
      backgroundColor: design.primaryInk,
    },
  })

  return styles
}

prepareStyles(createStyles)

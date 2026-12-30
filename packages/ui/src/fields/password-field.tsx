import { StyleSheet } from 'react-native'

import { drawFocusRing } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  PasswordBox,
  PasswordCapsLockNote,
  PasswordCaption,
  PasswordEye,
  type PasswordFieldProps,
  PasswordInput,
  PasswordRules,
  PasswordShell,
  PasswordStrength,
} from './password-field-parts'

export type { PasswordRule } from './password-field-parts'

export function PasswordField(settings: PasswordFieldProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <PasswordBox
      settings={settings}
      style={[settings.disabled && styles.disabled, settings.style]}
    >
      <PasswordCaption style={styles.caption} />

      <PasswordShell style={styles.shell} focusedStyle={styles.shellFocused}>
        <PasswordInput style={styles.field} />
        <PasswordEye
          style={styles.eye}
          slashStyle={styles.slash}
          color={design.mutedForeground}
        />
      </PasswordShell>

      <PasswordCapsLockNote style={styles.note} />

      <PasswordStrength
        style={styles.strength}
        partStyle={styles.part}
        partFillStyle={styles.partFill}
        wordPlaceStyle={styles.strengthPlace}
        wordStyle={styles.strengthWord}
      />

      <PasswordRules
        style={styles.rules}
        ruleStyle={styles.rule}
        markStyle={styles.mark}
        missedMarkStyle={styles.markMissed}
        markFillStyle={styles.markFill}
        penStyle={styles.pen}
        checkColor={design.primaryForeground}
        wordsStyle={styles.ruleWords}
        metWordsStyle={styles.ruleWordsMet}
        missedWordsStyle={styles.ruleWordsMissed}
      />
    </PasswordBox>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    caption: {
      marginBottom: design.captionGap,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    shell: {
      height: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      borderColor: design.input,
      backgroundColor: design.background,
    },
    shellFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    field: {
      flex: 1,
      minWidth: 0,
      alignSelf: 'stretch',
      paddingHorizontal: design.fieldPaddingHorizontal,
      // Android's own padding would push the words up.
      paddingVertical: 0,
      color: design.foreground,
      fontSize: design.labelSize,
      // The ring of the shell replaces the browser's own focus outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    eye: {
      width: 44,
      height: design.controlHeight - 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    // The line through the eye while the password is shown.
    slash: {
      position: 'absolute',
      top: 0,
      start: 0,
      height: 20,
      overflow: 'hidden',
    },
    note: {
      marginTop: design.captionGap,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
    },
    strength: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 10,
    },
    part: {
      flex: 1,
      height: 4,
      overflow: 'hidden',
      borderRadius: 2,
      backgroundColor: design.secondary,
    },
    partFill: {
      height: 4,
      borderRadius: 2,
      backgroundColor: design.primary,
    },
    strengthPlace: {
      minWidth: 52,
      marginStart: 6,
      alignItems: 'flex-end',
    },
    strengthWord: {
      color: design.mutedForeground,
      fontSize: 12,
    },
    rules: {
      gap: 8,
      marginTop: 12,
    },
    rule: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    mark: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: design.input,
    },
    markMissed: {
      borderColor: design.destructive,
    },
    markFill: {
      position: 'absolute',
      top: -1,
      start: -1,
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: design.primary,
    },
    pen: {
      height: 16,
      overflow: 'hidden',
    },
    ruleWords: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 13,
    },
    ruleWordsMet: {
      color: design.foreground,
    },
    // The ring is red. Small red words would be hard to read in dark.
    ruleWordsMissed: {
      color: design.foreground,
      fontWeight: '500',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)

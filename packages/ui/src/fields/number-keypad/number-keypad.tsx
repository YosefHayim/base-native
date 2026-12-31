import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  BottomStartKey,
  DeleteKey,
  DigitKey,
  KeypadBox,
  KeypadRow,
  type NumberKeypadProps,
} from './number-keypad-parts'

export {
  type KeypadExtraKey,
  type KeypadKind,
  type KeypadRules,
  type KeypadSize,
  typeOnKeypad,
} from './number-keypad-parts'

export function NumberKeypad(settings: NumberKeypadProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const size = settings.size ?? 'md'

  const sizes = {
    sm: { key: styles.keySmall, digit: styles.digitSmall },
    md: { key: styles.keyMedium, digit: styles.digitMedium },
    lg: { key: styles.keyLarge, digit: styles.digitLarge },
  }
  const digitStyle = [styles.digit, sizes[size].digit]
  const plainKey = {
    style: [styles.key, sizes[size].key],
    pressedStyle: styles.pressedKey,
  }
  const digitKey = {
    style: [styles.key, sizes[size].key, styles.digitPlate],
    pressedStyle: [styles.pressedKey, styles.pressedDigitPlate],
  }

  function showDigit(digit: string) {
    return (
      <DigitKey
        {...digitKey}
        key={digit}
        digit={digit}
        wordsStyle={digitStyle}
      />
    )
  }

  function showRow(digits: readonly string[]) {
    return (
      <KeypadRow style={styles.row} mirroredStyle={styles.rowKeptLeftToRight}>
        {digits.map(showDigit)}
      </KeypadRow>
    )
  }

  return (
    <KeypadBox
      settings={settings}
      frameStyle={[styles.outside, settings.style]}
      style={[styles.keypad, settings.disabled && styles.disabled]}
    >
      {showRow(['1', '2', '3'])}
      {showRow(['4', '5', '6'])}
      {showRow(['7', '8', '9'])}

      <KeypadRow style={styles.row} mirroredStyle={styles.rowKeptLeftToRight}>
        <BottomStartKey
          {...plainKey}
          signStyle={digitStyle}
          wordsStyle={styles.extraLabel}
          emptyStyle={styles.emptyPlace}
        />
        {showDigit('0')}
        <DeleteKey {...plainKey} markColor={design.foreground} />
      </KeypadRow>
    </KeypadBox>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    keypad: {
      gap: design.actionGap,
      borderRadius: design.radiusLarge,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    row: {
      flexDirection: 'row',
      gap: design.actionGap,
    },
    // Number keys run 1 2 3 from the left in every language.
    rowKeptLeftToRight: {
      flexDirection: 'row-reverse',
    },
    key: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      userSelect: 'none',
    },
    emptyPlace: {
      flex: 1,
    },
    keySmall: {
      height: design.controlHeightLarge + 4,
    },
    keyMedium: {
      height: design.controlHeightLarge + 16,
    },
    keyLarge: {
      height: design.controlHeightLarge + 28,
    },
    digitPlate: {
      backgroundColor: design.secondary,
    },
    pressedKey: {
      backgroundColor: design.accent,
      transform: [{ scale: 0.97 }],
    },
    pressedDigitPlate: {
      backgroundColor: design.secondaryPressed,
    },
    digit: {
      color: design.foreground,
      fontVariant: ['tabular-nums'],
      fontWeight: '500',
    },
    digitSmall: {
      fontSize: design.titleSize,
    },
    digitMedium: {
      fontSize: design.titleSize + 5,
    },
    digitLarge: {
      fontSize: design.titleSize + 10,
    },
    extraLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)

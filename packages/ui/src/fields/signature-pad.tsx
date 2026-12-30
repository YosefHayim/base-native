import { StyleSheet } from 'react-native'

import { Button } from '../buttons/button'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { neverScrolls } from '../device/web-touches'
import {
  SIGNATURE_HEIGHT,
  SIGNATURE_WIDTH,
  SignatureBox,
  type SignatureButton,
  SignatureButtons,
  SignatureGuide,
  type SignaturePadProps,
  SignatureSheet,
} from './signature-pad-parts'

export {
  isTooClose,
  placeOnSignature,
  type SignaturePoint,
  type SignatureStroke,
  writeSignatureSvg,
  writeStrokePath,
} from './signature-pad-parts'

export function SignaturePad(settings: SignaturePadProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  function showButton(button: SignatureButton) {
    return (
      <Button
        key={button.label}
        entrance="none"
        size="sm"
        variant="ghost"
        {...button}
      />
    )
  }

  return (
    <SignatureBox settings={settings} style={[styles.root, settings.style]}>
      <SignatureSheet
        style={[
          styles.pad,
          settings.invalid && styles.padInvalid,
          settings.disabled && styles.padDisabled,
        ]}
      >
        <SignatureGuide
          style={styles.guide}
          lineStyle={styles.line}
          placeholderStyle={styles.placeholder}
          markColor={design.mutedForeground}
        />
      </SignatureSheet>

      <SignatureButtons style={styles.actions} renderButton={showButton} />
    </SignatureBox>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      width: '100%',
      gap: design.captionGap,
    },
    pad: {
      width: '100%',
      aspectRatio: SIGNATURE_WIDTH / SIGNATURE_HEIGHT,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      ...neverScrolls,
      userSelect: 'none',
    },
    padInvalid: {
      borderColor: design.destructive,
    },
    padDisabled: {
      opacity: design.disabledOpacity,
    },
    guide: {
      position: 'absolute',
      start: '6%',
      end: '6%',
      bottom: '22%',
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: design.actionGap,
      pointerEvents: 'none',
    },
    line: {
      flex: 1,
      minHeight: 28,
      justifyContent: 'flex-end',
      paddingBottom: design.captionGap,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    placeholder: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      userSelect: 'none',
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      // The word Clear, not the room around it, lines up with the pad.
      marginEnd: -design.buttonPaddingSmall,
    },
  })

  return styles
}

prepareStyles(createStyles)

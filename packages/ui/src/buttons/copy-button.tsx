import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  CopyButtonBox,
  type CopyButtonSettings,
  CopyGlyph,
  CopyLabel,
  WidthHolders,
} from './copy-button-parts'

export type CopyButtonVariant = 'words' | 'icon'
export type CopyButtonSize = 'sm' | 'md' | 'lg'

interface CopyButtonProps extends CopyButtonSettings {
  variant?: CopyButtonVariant
  size?: CopyButtonSize
}

export function CopyButton({
  variant = 'words',
  size = 'md',
  ...settings
}: CopyButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <CopyButtonBox
      {...settings}
      plateHeight={readPlateHeight(size, design)}
      plateStyle={pickPlateLook(variant, size, styles)}
      pressedStyle={styles.pressed}
      disabledStyle={styles.disabled}
    >
      <View style={styles.face}>
        <CopyGlyph
          side={GLYPH_SIDE}
          sheetsColor={design.foreground}
          checkColor={design.primaryInk}
          style={styles.glyph}
          checkStyle={styles.check}
        />
        {variant == 'words' && <CopyLabel style={styles.label} />}
      </View>

      {variant == 'words' && (
        <WidthHolders style={styles.widthHolders} labelStyle={styles.label} />
      )}
    </CopyButtonBox>
  )
}

const GLYPH_SIDE = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    small: {
      height: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
    },
    medium: {
      height: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    large: {
      height: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingLarge,
    },
    iconOnly: {
      aspectRatio: 1,
      paddingHorizontal: 0,
      borderColor: design.transparent,
      backgroundColor: design.transparent,
    },
    pressed: {
      backgroundColor: design.accent,
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    face: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    glyph: {
      width: GLYPH_SIDE,
      height: GLYPH_SIDE,
    },
    check: {
      position: 'absolute',
      top: 0,
      start: 0,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    widthHolders: {
      height: 0,
      overflow: 'hidden',
      opacity: 0,
      paddingStart: GLYPH_SIDE + design.actionGap,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickPlateLook(
  variant: CopyButtonVariant,
  size: CopyButtonSize,
  styles: Styles,
) {
  const sizeLook = pickSizeLook(size, styles)

  if (variant == 'icon') {
    return [styles.plate, sizeLook, styles.iconOnly]
  }

  return [styles.plate, sizeLook]
}

function pickSizeLook(size: CopyButtonSize, styles: Styles) {
  switch (size) {
    case 'sm':
      return styles.small

    case 'md':
      return styles.medium

    case 'lg':
      return styles.large
  }
}

function readPlateHeight(size: CopyButtonSize, design: Design): number {
  switch (size) {
    case 'sm':
      return design.controlHeightSmall

    case 'md':
      return design.controlHeight

    case 'lg':
      return design.controlHeightLarge
  }
}

prepareStyles(createStyles)

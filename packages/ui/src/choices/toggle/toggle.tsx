import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  ToggleButton,
  ToggleLabel,
  type ToggleProps,
  type ToggleSize,
  type ToggleVariant,
} from './toggle-parts'

export { pickTogglePressed, type ToggleFace } from './toggle-parts'

export function Toggle({
  variant = 'default',
  size = 'md',
  children,
  ...settings
}: ToggleProps) {
  const styles = useStyles(createStyles)
  const sizeStyle = pickToggleSize(size, styles)
  const variantStyle = pickToggleVariant(variant, styles)

  return (
    <ToggleButton
      {...settings}
      sizeStyle={sizeStyle}
      boxStyle={[styles.plate, sizeStyle, variantStyle]}
      heldStyle={styles.held}
      disabledStyle={styles.disabled}
      fillStyle={styles.fill}
    >
      <ToggleLabel style={styles.label}>{children}</ToggleLabel>
    </ToggleButton>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
      borderRadius: design.radiusMedium,
      overflow: 'hidden',
    },
    held: {
      transform: [{ scale: 0.98 }],
    },
    sizeDefault: {
      height: design.controlHeight,
      minWidth: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    sizeSmall: {
      height: design.controlHeightSmall,
      minWidth: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
    },
    sizeLarge: {
      height: design.controlHeightLarge,
      minWidth: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    defaultOff: {
      backgroundColor: design.transparent,
    },
    outlineOff: {
      backgroundColor: design.transparent,
      borderWidth: 1,
      borderColor: design.border,
    },
    // Shows while the toggle is on.
    fill: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: design.secondary,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickToggleVariant(variant: ToggleVariant, styles: Styles) {
  switch (variant) {
    case 'default':
      return styles.defaultOff

    case 'outline':
      return styles.outlineOff
  }
}

function pickToggleSize(size: ToggleSize, styles: Styles) {
  switch (size) {
    case 'md':
      return styles.sizeDefault

    case 'sm':
      return styles.sizeSmall

    case 'lg':
      return styles.sizeLarge
  }
}

prepareStyles(createStyles)

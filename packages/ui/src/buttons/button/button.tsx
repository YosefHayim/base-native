import { useMemo } from 'react'
import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Liquid } from '../press-movements/liquid/liquid'
import type {
  ButtonPlate,
  PressMovement,
} from '../press-movements/press-movement'
import { useMovementOfButton } from '../use-press-movement'
import { joinableControls } from './joint'
import {
  ButtonBox,
  ButtonFaceIcon,
  ButtonLabel,
  type ButtonProps,
  ButtonRow,
  type SizeNumbers,
  type VariantColors,
} from './parts'

export type { ButtonProps } from './parts'

// How every button of the app moves when it is pressed. For another movement in
// the whole app, change this one word.
const usualMovement: PressMovement = Liquid

export type ButtonVariant =
  'primary' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'

export type ButtonSize =
  'md' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg'

export function Button({
  variant = 'primary',
  size = 'md',
  movement,
  ...settings
}: ButtonProps) {
  const styles = useStyles(createStyles)
  const plate = useButtonPlate({ variant, size })
  const shownMovement = usePressMovement({ movement, variant })
  // Only null asks for a still button. undefined is the app's usual movement.
  const isKeptStill = movement === null

  return (
    <ButtonBox
      {...settings}
      variant={variant}
      plate={plate}
      movement={shownMovement}
      looks={{
        outside: styles.outside,
        pressed: isKeptStill == false && styles.pressed,
        disabled: styles.disabled,
        drainedLabel: styles.drainedLabel,
        linkLabelPressed: styles.linkLabelPressed,
      }}
    >
      <ButtonRow style={styles.iconAndLabel}>
        <ButtonFaceIcon />
        <ButtonLabel style={styles.label} />
      </ButtonRow>
    </ButtonBox>
  )
}

function describeVariants(
  design: Design,
): Record<ButtonVariant, VariantColors> {
  return {
    primary: {
      color: design.primary,
      pressedColor: design.primaryPressed,
      disabledColor: design.secondary,
      labelColor: design.primaryForeground,
      borderColor: null,
      hasPlate: true,
    },
    destructive: {
      color: design.destructive,
      pressedColor: design.destructivePressed,
      disabledColor: design.secondary,
      labelColor: design.destructiveForeground,
      borderColor: null,
      hasPlate: true,
    },
    outline: {
      color: design.background,
      pressedColor: design.accent,
      disabledColor: design.background,
      labelColor: design.foreground,
      borderColor: design.border,
      hasPlate: true,
    },
    secondary: {
      color: design.secondary,
      pressedColor: design.secondaryPressed,
      disabledColor: design.secondary,
      labelColor: design.secondaryForeground,
      borderColor: null,
      hasPlate: true,
    },
    ghost: {
      color: design.transparent,
      pressedColor: design.accent,
      disabledColor: design.transparent,
      labelColor: design.foreground,
      borderColor: null,
      hasPlate: false,
    },
    link: {
      color: design.transparent,
      pressedColor: design.transparent,
      disabledColor: design.transparent,
      labelColor: design.primaryInk,
      borderColor: null,
      hasPlate: false,
    },
  }
}

function describeSizes(design: Design): Record<ButtonSize, SizeNumbers> {
  return {
    xs: {
      height: design.controlHeightExtraSmall,
      paddingHorizontal: design.buttonPaddingExtraSmall,
    },
    sm: {
      height: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
    },
    md: {
      height: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    lg: {
      height: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingLarge,
    },
    'icon-xs': describeIconSize(design.controlHeightExtraSmall),
    'icon-sm': describeIconSize(design.controlHeightSmall),
    icon: describeIconSize(design.controlHeight),
    'icon-lg': describeIconSize(design.controlHeightLarge),
  }
}

function describeIconSize(side: number): SizeNumbers {
  return { width: side, height: side, paddingHorizontal: 0 }
}

// The rest is for StatusButton, ConfirmButton, CountButton, ButtonGroup and
// other parts around a button, so that they follow the looks of this file.
export function usePressMovement({
  movement,
  variant,
}: Pick<ButtonProps, 'movement' | 'variant'>): PressMovement | null {
  return useMovementOfButton({ movement, variant, usualMovement })
}

// The plate of a button, for whatever is drawn on it or beside it.
export function useButtonPlate({
  variant = 'primary',
  size = 'md',
}: Pick<ButtonProps, 'variant' | 'size'>): ButtonPlate {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const colors = useStyles(describeVariants)[variant]
  const numbers = useStyles(describeSizes)[size]

  // A new plate makes the whole button draw again, so it only changes with the
  // design, the variant or the size. That keeps a page with many buttons quick.
  return useMemo(
    function describePlate() {
      const { borderColor, color, disabledColor, pressedColor } = colors

      return {
        ...colors,
        ...numbers,
        corner: design.radiusMedium,
        look: [
          styles.plate,
          numbers,
          { backgroundColor: color },
          borderColor != null && [styles.lined, { borderColor }],
        ],
        pressedLook: { backgroundColor: pressedColor },
        disabledLook: { backgroundColor: disabledColor },
      }
    },
    [design, styles, colors, numbers],
  )
}

export function readButtonHeight(design: Design, size: ButtonSize = 'md') {
  return describeSizes(design)[size].height
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      alignItems: 'center',
      justifyContent: 'center',
    },
    lined: {
      borderWidth: 1,
    },
    // A movement draws the plate. This keeps its place and has the focus ring.
    outside: {
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    pressed: {
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    label: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    drainedLabel: {
      color: design.mutedForeground,
    },
    linkLabelPressed: {
      textDecorationLine: 'underline',
    },
    iconAndLabel: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
prepareStyles(describeVariants)
prepareStyles(describeSizes)
joinableControls.set(Button, readButtonHeight)

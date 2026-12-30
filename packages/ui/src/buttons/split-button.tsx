import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { Text } from '../words-and-labels/text'
import {
  MainHalf,
  MenuHalf,
  OpenTurn,
  SplitButtonBox,
  type SplitButtonSettings,
} from './split-button-parts'

export type { SplitButtonAction } from './split-button-menu'

export type SplitButtonVariant =
  'primary' | 'secondary' | 'outline' | 'destructive'

export type SplitButtonSize = 'sm' | 'md' | 'lg'

interface SplitButtonProps extends SplitButtonSettings {
  variant?: SplitButtonVariant
  size?: SplitButtonSize
}

export function SplitButton({
  variant = 'primary',
  size = 'md',
  ...settings
}: SplitButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const paints = pickPaints(variant, design)
  const { height, padding } = readMeasures(size, design)
  const bodyPaint = {
    height,
    backgroundColor: paints.plate,
    borderColor: paints.border,
  }
  // The focus ring lies on the plate, so it has the color of the words there.
  const halfLook = [styles.half, { outlineColor: paints.ink }]
  const pressedLook = { backgroundColor: paints.pressed }

  return (
    <SplitButtonBox
      {...settings}
      height={height}
      outsideStyle={[styles.outside, settings.style]}
      bodyStyle={[styles.body, bodyPaint, settings.disabled && styles.disabled]}
      rowStyle={styles.halves}
    >
      <MainHalf
        style={[halfLook, styles.main, { paddingHorizontal: padding }]}
        pressedStyle={pressedLook}
      >
        <Text numberOfLines={1} style={[styles.label, { color: paints.ink }]}>
          {settings.label}
        </Text>
      </MainHalf>

      <View style={[styles.seam, { backgroundColor: paints.seam }]} />

      <MenuHalf
        style={[halfLook, { width: height }]}
        pressedStyle={pressedLook}
      >
        <OpenTurn openStyle={styles.arrowUp}>
          <ChevronDownIcon color={paints.ink} height={16} width={16} />
        </OpenTurn>
      </MenuHalf>
    </SplitButtonBox>
  )
}

function readMeasures(size: SplitButtonSize, design: Design) {
  switch (size) {
    case 'sm':
      return {
        height: design.controlHeightSmall,
        padding: design.buttonPaddingSmall,
      }

    case 'md':
      return {
        height: design.controlHeight,
        padding: design.buttonPaddingHorizontal,
      }

    case 'lg':
      return {
        height: design.controlHeightLarge,
        padding: design.buttonPaddingLarge,
      }
  }
}

function pickPaints(variant: SplitButtonVariant, design: Design) {
  switch (variant) {
    case 'primary':
      return {
        plate: design.primary,
        pressed: design.primaryPanel,
        ink: design.primaryForeground,
        seam: design.primaryForeground,
        border: design.transparent,
      }

    case 'secondary':
      return {
        plate: design.secondary,
        pressed: design.secondaryPressed,
        ink: design.secondaryForeground,
        seam: design.secondaryForeground,
        border: design.transparent,
      }

    case 'outline':
      return {
        plate: design.background,
        pressed: design.accent,
        ink: design.foreground,
        seam: design.foreground,
        border: design.border,
      }

    case 'destructive':
      return {
        plate: design.destructive,
        pressed: design.destructivePressed,
        ink: design.destructiveForeground,
        seam: design.destructiveForeground,
        border: design.transparent,
      }
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
    },
    body: {
      overflow: 'hidden',
      borderWidth: 1,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    halves: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    half: {
      alignItems: 'center',
      justifyContent: 'center',
      // The body cuts off what lies outside, so the focus ring goes inside.
      outlineOffset: -3,
    },
    main: {
      flexGrow: 1,
      flexShrink: 1,
    },
    label: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    seam: {
      width: 1,
      marginVertical: 8,
      opacity: 0.22,
    },
    arrowUp: {
      transform: [{ rotate: '180deg' }],
    },
  })

  return styles
}

prepareStyles(createStyles)

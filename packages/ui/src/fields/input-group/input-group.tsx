import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  type ViewStyle,
} from 'react-native'

import { drawFocusRing } from '../../design/design/design'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Text } from '../../words-and-labels/text/text'
import {
  GroupAddonPress,
  GroupBox,
  GroupButtonPress,
  GroupField,
  type InputGroupAddonProps,
  type InputGroupFieldProps,
  type InputGroupProps,
} from './parts'

interface InputGroupButtonProps {
  // Names a button that shows only an icon.
  label?: string
  children: ReactNode
  variant?:
    | 'primary'
    | 'destructive'
    | 'outline'
    | 'secondary'
    | 'ghost'
    | 'link'
  size?: 'xs' | 'sm' | 'icon-xs' | 'icon-sm'
  onPress?: () => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface InputGroupTextProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function InputGroup(settings: InputGroupProps) {
  const styles = useStyles(createStyles)

  return (
    <GroupBox
      {...settings}
      addonType={InputGroupAddon}
      frameStyle={styles.fill}
      boxStyle={styles.group}
      focusedStyle={styles.focused}
      invalidStyle={styles.invalid}
      disabledStyle={styles.disabled}
    />
  )
}

export function InputGroupAddon({
  children,
  align = 'inline-start',
  style,
}: InputGroupAddonProps) {
  const styles = useStyles(createStyles)
  const alignStyles = {
    'inline-start': styles.addonStart,
    'inline-end': styles.addonEnd,
    'block-start': styles.addonBlock,
    'block-end': styles.addonBlock,
  }
  let words = children

  if (typeof children == 'string') {
    words = <Text style={styles.mutedLabel}>{children}</Text>
  }

  return (
    <GroupAddonPress style={[styles.addon, alignStyles[align], style]}>
      {words}
    </GroupAddonPress>
  )
}

export function InputGroupButton({
  label,
  children,
  variant = 'ghost',
  size = 'xs',
  onPress,
  disabled = false,
  style,
}: InputGroupButtonProps) {
  const styles = useStyles(createStyles)
  const plateStyles = {
    primary: styles.primaryPlate,
    destructive: styles.destructivePlate,
    outline: styles.outlinePlate,
    secondary: styles.secondaryPlate,
    ghost: styles.clearPlate,
    link: styles.clearPlate,
  }
  const labelStyles = {
    primary: styles.primaryLabel,
    destructive: styles.destructiveLabel,
    outline: styles.foregroundLabel,
    secondary: styles.secondaryLabel,
    ghost: styles.foregroundLabel,
    link: styles.foregroundLabel,
  }
  const sizeStyles = {
    xs: styles.sizeXs,
    sm: styles.sizeSm,
    'icon-xs': styles.sizeIconXs,
    'icon-sm': styles.sizeIconSm,
  }
  const labelSizeStyles = {
    xs: styles.labelExtraSmall,
    sm: styles.labelSmall,
    'icon-xs': styles.labelExtraSmall,
    'icon-sm': styles.labelSmall,
  }
  let words = children

  if (typeof children == 'string') {
    const wordsStyle = [
      styles.buttonLabel,
      labelSizeStyles[size],
      labelStyles[variant],
    ]

    words = <Text style={wordsStyle}>{children}</Text>
  }

  return (
    <GroupButtonPress
      label={label}
      onPress={onPress}
      disabled={disabled}
      plateStyle={[styles.button, sizeStyles[size], plateStyles[variant]]}
      disabledStyle={styles.disabled}
      style={style}
    >
      {words}
    </GroupButtonPress>
  )
}

export function InputGroupText({ children, style }: InputGroupTextProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.mutedLabel, style]}>{children}</Text>
}

export function InputGroupInput(settings: InputGroupFieldProps) {
  const styles = useStyles(createStyles)

  return <GroupField {...settings} fieldStyle={styles.field} />
}

export function InputGroupTextarea(settings: InputGroupFieldProps) {
  const styles = useStyles(createStyles)

  return (
    <GroupField
      {...settings}
      multiline={true}
      fieldStyle={[styles.field, styles.textarea]}
    />
  )
}

const FULL_WIDTH = '100%'
const BORDER_WIDTH = 1
const TEXTAREA_MINIMUM_HEIGHT = 64

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    fill: {
      width: FULL_WIDTH,
    },
    group: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      width: FULL_WIDTH,
      minHeight: design.controlHeight,
      borderWidth: BORDER_WIDTH,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    focused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    invalid: {
      borderColor: design.destructive,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    addon: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.captionGap,
    },
    // The field has its own padding on the side that faces the addon.
    addonStart: {
      paddingEnd: 0,
    },
    addonEnd: {
      paddingStart: 0,
      paddingEnd: design.captionGap,
    },
    addonBlock: {
      alignSelf: 'stretch',
      flexBasis: FULL_WIDTH,
      justifyContent: 'flex-start',
      minWidth: FULL_WIDTH,
      width: FULL_WIDTH,
    },
    mutedLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.captionGap,
      borderRadius: design.radiusMedium,
    },
    buttonLabel: {
      fontSize: design.labelSize,
      fontWeight: '500',
      textAlignVertical: 'center',
      includeFontPadding: false,
    },
    labelExtraSmall: {
      lineHeight: design.controlHeightExtraSmall,
    },
    labelSmall: {
      lineHeight: design.controlHeightSmall,
    },
    sizeXs: {
      height: design.controlHeightExtraSmall,
      paddingHorizontal: design.buttonPaddingExtraSmall,
    },
    sizeSm: {
      height: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
    },
    sizeIconXs: {
      width: design.controlHeightExtraSmall,
      height: design.controlHeightExtraSmall,
      paddingHorizontal: 0,
      paddingVertical: 0,
    },
    sizeIconSm: {
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      paddingHorizontal: 0,
      paddingVertical: 0,
    },
    primaryPlate: {
      backgroundColor: design.primary,
    },
    destructivePlate: {
      backgroundColor: design.destructive,
    },
    outlinePlate: {
      backgroundColor: design.transparent,
      borderWidth: BORDER_WIDTH,
      borderColor: design.border,
    },
    secondaryPlate: {
      backgroundColor: design.secondary,
    },
    clearPlate: {
      backgroundColor: design.transparent,
    },
    primaryLabel: {
      color: design.primaryForeground,
    },
    destructiveLabel: {
      color: design.destructiveForeground,
    },
    secondaryLabel: {
      color: design.secondaryForeground,
    },
    foregroundLabel: {
      color: design.foreground,
    },
    field: {
      flex: 1,
      minWidth: 0,
      minHeight: design.controlHeight - BORDER_WIDTH * 2,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.captionGap,
      borderWidth: 0,
      backgroundColor: design.transparent,
      color: design.foreground,
      fontSize: design.labelSize,
      // The group draws the focus ring, not the browser.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    textarea: {
      minHeight: TEXTAREA_MINIMUM_HEIGHT,
      // Android centers a multiline field unless the text starts at the top.
      textAlignVertical: 'top',
    },
  })

  return styles
}

prepareStyles(createStyles)

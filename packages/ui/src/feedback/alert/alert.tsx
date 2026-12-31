import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Button } from '../../buttons/button/button'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { splitPlace } from '../../motion/style-places'
import { Text } from '../../words-and-labels/text/text'
import {
  AlertBox,
  type AlertProps,
  AlertSurface,
  type AlertVariant,
  useAlertVariant,
} from './parts'

interface AlertColors {
  backgroundColor: string
  borderColor: string
  titleColor: string
  descriptionColor: string
}

interface AlertTextProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface AlertLook {
  plate: Styles['defaultPlate'] | Styles['destructivePlate']
  title: Styles['defaultTitle'] | Styles['destructiveTitle']
  description: Styles['defaultDescription'] | Styles['destructiveDescription']
}

type AlertActionsProps = Pick<
  AlertProps,
  'confirmLabel' | 'closeLabel' | 'layout' | 'onConfirm' | 'onClose'
>

interface AlertButtonProps {
  label: string
  onPress: (() => void) | null | undefined
  variant: 'outline' | 'primary'
}

interface AlertPlateProps {
  actions: ReactNode
  children: ReactNode
  layout: NonNullable<AlertProps['layout']>
  plateLook: AlertLook['plate']
  style: StyleProp<ViewStyle>
}

export function Alert({
  children,
  layout = 'stacked',
  style,
  variant = 'default',
  entrance,
  ...actions
}: AlertProps) {
  const styles = useStyles(createStyles)
  const chosenLook = pickAlertLook(variant, styles)
  const { place, look } = splitPlace(style)

  return (
    <AlertBox entrance={entrance} place={place} variant={variant}>
      <AlertPlate
        actions={<AlertActions {...actions} layout={layout} />}
        layout={layout}
        plateLook={chosenLook.plate}
        style={look}
      >
        {children}
      </AlertPlate>
    </AlertBox>
  )
}

// The words lie above the buttons, or before them in a banner.
function AlertPlate({
  actions,
  children,
  layout,
  plateLook,
  style,
}: AlertPlateProps) {
  const styles = useStyles(createStyles)

  switch (layout) {
    case 'stacked':
      return (
        <AlertSurface style={[styles.plate, plateLook, style]}>
          {children}
        </AlertSurface>
      )

    case 'floating':
      return (
        <AlertSurface style={[styles.plate, plateLook, styles.floating, style]}>
          <View style={styles.words}>{children}</View>
          {actions}
        </AlertSurface>
      )

    case 'banner':
      return (
        <AlertSurface style={[styles.plate, plateLook, styles.banner, style]}>
          <View style={styles.words}>{children}</View>
          {actions}
        </AlertSurface>
      )
  }
}

// Shown only when both buttons have their words.
function AlertActions({
  confirmLabel = null,
  closeLabel = null,
  layout,
  onConfirm,
  onClose,
}: AlertActionsProps) {
  const styles = useStyles(createStyles)

  if (layout == 'stacked' || confirmLabel == null || closeLabel == null) {
    return null
  }

  return (
    <View
      style={[styles.actions, layout == 'floating' && styles.floatingActions]}
    >
      <AlertButton label={closeLabel} onPress={onClose} variant="outline" />
      <AlertButton label={confirmLabel} onPress={onConfirm} variant="primary" />
    </View>
  )
}

// A button without something to do gets no onPress at all.
function AlertButton({ label, onPress, variant }: AlertButtonProps) {
  if (onPress == null) {
    return <Button label={label} size="sm" variant={variant} />
  }

  return <Button label={label} onPress={onPress} size="sm" variant={variant} />
}

export function AlertTitle({ children, style }: AlertTextProps) {
  const styles = useStyles(createStyles)
  const variant = useAlertVariant()
  const chosenLook = pickAlertLook(variant, styles)
  const alertTitleLook = [styles.title, chosenLook.title, style]

  return (
    <Text numberOfLines={1} style={alertTitleLook}>
      {children}
    </Text>
  )
}

export function AlertDescription({ children, style }: AlertTextProps) {
  const styles = useStyles(createStyles)
  const variant = useAlertVariant()
  const chosenLook = pickAlertLook(variant, styles)
  const alertDescriptionLook = [
    styles.description,
    chosenLook.description,
    style,
  ]

  return <Text style={alertDescriptionLook}>{children}</Text>
}

const alertLineHeight = 20

function createStyles(design: Design) {
  const defaultColors = pickAlertColors('default', design)
  const destructiveColors = pickAlertColors('destructive', design)

  const styles = StyleSheet.create({
    plate: {
      alignSelf: 'stretch',
      gap: design.captionGap,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingVertical: design.buttonPaddingSmall,
      borderWidth: 1,
      borderRadius: design.radiusNotice,
    },
    defaultPlate: {
      backgroundColor: defaultColors.backgroundColor,
      borderColor: defaultColors.borderColor,
    },
    destructivePlate: {
      backgroundColor: destructiveColors.backgroundColor,
      borderColor: destructiveColors.borderColor,
    },
    floating: {
      paddingHorizontal: design.dialogPadding,
      paddingVertical: design.dialogPadding,
      gap: design.dialogGap,
    },
    banner: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
      gap: design.dialogGap,
    },
    words: {
      flexGrow: 1,
      flexShrink: 1,
      gap: 2,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    floatingActions: {
      alignSelf: 'flex-end',
    },
    title: {
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: alertLineHeight,
    },
    description: {
      fontSize: design.labelSize,
      lineHeight: alertLineHeight,
    },
    defaultTitle: {
      color: defaultColors.titleColor,
    },
    destructiveTitle: {
      color: destructiveColors.titleColor,
    },
    defaultDescription: {
      color: defaultColors.descriptionColor,
    },
    destructiveDescription: {
      color: destructiveColors.descriptionColor,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

export function pickAlertColors(
  variant: AlertVariant,
  design: Design,
): AlertColors {
  switch (variant) {
    case 'default':
      return {
        backgroundColor: design.card,
        borderColor: design.border,
        titleColor: design.foreground,
        descriptionColor: design.mutedForeground,
      }

    case 'destructive':
      return {
        backgroundColor: design.card,
        borderColor: design.border,
        titleColor: design.destructiveInk,
        descriptionColor: design.destructiveInk,
      }
  }
}

function pickAlertLook(variant: AlertVariant, styles: Styles): AlertLook {
  switch (variant) {
    case 'default':
      return {
        plate: styles.defaultPlate,
        title: styles.defaultTitle,
        description: styles.defaultDescription,
      }

    case 'destructive':
      return {
        plate: styles.destructivePlate,
        title: styles.destructiveTitle,
        description: styles.destructiveDescription,
      }
  }
}

prepareStyles(createStyles)

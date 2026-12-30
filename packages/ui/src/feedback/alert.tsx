import {
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

type AlertVariant = 'default' | 'destructive'
type AlertLayout = 'stacked' | 'floating' | 'banner'

interface AlertColors {
  backgroundColor: string
  borderColor: string
  titleColor: string
  descriptionColor: string
}

interface AlertProps {
  children: ReactNode
  confirmLabel?: string | null
  closeLabel?: string | null
  layout?: AlertLayout
  onConfirm?: (() => void) | null
  onClose?: (() => void) | null
  style?: StyleProp<ViewStyle>
  variant?: AlertVariant
  entrance?: EntrancePreset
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

interface AlertActionButtonProps {
  label: string
  onPress: (() => void) | null
  variant: 'outline' | 'primary'
}

interface AlertActionPart {
  id: string
  label: string
  onPress: (() => void) | null
  variant: 'outline' | 'primary'
}

interface AlertActionFields {
  confirmLabel: string | null
  dismissLabel: string | null
  layout: AlertLayout
  onConfirm: (() => void) | null
  onDismiss: (() => void) | null
}

interface AlertPlateProps {
  actions: ReactNode
  children: ReactNode
  layout: AlertLayout
  plateLook: AlertLook['plate']
  style?: StyleProp<ViewStyle>
}

function AlertActionButton({
  label,
  onPress,
  variant,
}: AlertActionButtonProps) {
  if (onPress == null) {
    return <Button label={label} size="sm" variant={variant} />
  }

  return <Button label={label} onPress={onPress} size="sm" variant={variant} />
}

function showAlertAction(part: AlertActionPart) {
  return (
    <AlertActionButton
      key={part.id}
      label={part.label}
      onPress={part.onPress}
      variant={part.variant}
    />
  )
}

function createAlertActions(
  {
    confirmLabel,
    dismissLabel,
    layout,
    onConfirm,
    onDismiss,
  }: AlertActionFields,
  styles: Styles,
) {
  if (layout == 'stacked') {
    return null
  }

  if (confirmLabel == null) {
    return null
  }

  if (dismissLabel == null) {
    return null
  }

  const alertActions: readonly AlertActionPart[] = [
    {
      id: 'dismiss',
      label: dismissLabel,
      onPress: onDismiss,
      variant: 'outline',
    },
    {
      id: 'confirm',
      label: confirmLabel,
      onPress: onConfirm,
      variant: 'primary',
    },
  ]
  const actionsLook = readActionsLook(layout, styles)

  return <View style={actionsLook}>{alertActions.map(showAlertAction)}</View>
}

function AlertPlate({
  actions,
  children,
  layout,
  plateLook,
  style,
}: AlertPlateProps): ReactElement {
  const styles = useStyles(createStyles)

  switch (layout) {
    case 'stacked':
      return (
        <View
          accessibilityRole="alert"
          style={[styles.plate, plateLook, style]}
        >
          {children}
        </View>
      )

    case 'floating':
      return (
        <View
          accessibilityRole="alert"
          style={[styles.plate, plateLook, styles.floating, style]}
        >
          <View style={styles.words}>{children}</View>
          {actions}
        </View>
      )

    case 'banner':
      return (
        <View
          accessibilityRole="alert"
          style={[styles.plate, plateLook, styles.banner, style]}
        >
          <View style={styles.words}>{children}</View>
          {actions}
        </View>
      )
  }
}

export function Alert({
  children,
  confirmLabel = null,
  closeLabel = null,
  layout = 'stacked',
  onConfirm = null,
  onClose = null,
  style,
  variant = 'default',
  entrance,
}: AlertProps) {
  const styles = useStyles(createStyles)
  const chosenLook = pickAlertLook(variant, styles)
  const actions = createAlertActions(
    {
      confirmLabel,
      dismissLabel: closeLabel,
      layout,
      onConfirm,
      onDismiss: onClose,
    },
    styles,
  )

  return (
    <Entrance preset={entrance}>
      <SharedAlertVariant value={variant}>
        <AlertPlate
          actions={actions}
          layout={layout}
          plateLook={chosenLook.plate}
          style={style}
        >
          {children}
        </AlertPlate>
      </SharedAlertVariant>
    </Entrance>
  )
}

export function AlertTitle({ children, style }: AlertTextProps) {
  const styles = useStyles(createStyles)
  const variant = useContext(SharedAlertVariant)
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
  const variant = useContext(SharedAlertVariant)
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

function readActionsLook(
  layout: AlertLayout,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (layout == 'floating') {
    return [styles.actions, styles.floatingActions]
  }

  return styles.actions
}

// A View does not pass color down to its text.
const SharedAlertVariant = createContext<AlertVariant>('default')

prepareStyles(createStyles)

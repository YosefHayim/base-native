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
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Entrance, type EntrancePreset } from '../motion/entrance'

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
  plate: Looks['defaultPlate'] | Looks['destructivePlate']
  title: Looks['defaultTitle'] | Looks['destructiveTitle']
  description: Looks['defaultDescription'] | Looks['destructiveDescription']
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
  const isPressMissing = onPress == null

  if (isPressMissing) {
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
  looks: Looks,
) {
  const isStacked = layout == 'stacked'

  if (isStacked) {
    return null
  }

  const isConfirmMissing = confirmLabel == null

  if (isConfirmMissing) {
    return null
  }

  const isDismissMissing = dismissLabel == null

  if (isDismissMissing) {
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
  const actionsLook = readActionsLook(layout, looks)

  return <View style={actionsLook}>{alertActions.map(showAlertAction)}</View>
}

function AlertPlate({
  actions,
  children,
  layout,
  plateLook,
  style,
}: AlertPlateProps): ReactElement {
  const looks = useLooks(describeLooks)

  switch (layout) {
    case 'stacked':
      return (
        <View accessibilityRole="alert" style={[looks.plate, plateLook, style]}>
          {children}
        </View>
      )

    case 'floating':
      return (
        <View
          accessibilityRole="alert"
          style={[looks.plate, plateLook, looks.floating, style]}
        >
          <View style={looks.words}>{children}</View>
          {actions}
        </View>
      )

    case 'banner':
      return (
        <View
          accessibilityRole="alert"
          style={[looks.plate, plateLook, looks.banner, style]}
        >
          <View style={looks.words}>{children}</View>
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
  const looks = useLooks(describeLooks)
  const chosenLook = pickAlertLook(variant, looks)
  const actions = createAlertActions(
    {
      confirmLabel,
      dismissLabel: closeLabel,
      layout,
      onConfirm,
      onDismiss: onClose,
    },
    looks,
  )

  return (
    <Entrance preset={entrance}>
      <sharedAlertVariant.Provider value={variant}>
        <AlertPlate
          actions={actions}
          layout={layout}
          plateLook={chosenLook.plate}
          style={style}
        >
          {children}
        </AlertPlate>
      </sharedAlertVariant.Provider>
    </Entrance>
  )
}

export function AlertTitle({ children, style }: AlertTextProps) {
  const looks = useLooks(describeLooks)
  const variant = useContext(sharedAlertVariant)
  const chosenLook = pickAlertLook(variant, looks)
  const alertTitleLook = [looks.title, chosenLook.title, style]
  const titleLineCount = 1

  return (
    <Text numberOfLines={titleLineCount} style={alertTitleLook}>
      {children}
    </Text>
  )
}

export function AlertDescription({ children, style }: AlertTextProps) {
  const looks = useLooks(describeLooks)
  const variant = useContext(sharedAlertVariant)
  const chosenLook = pickAlertLook(variant, looks)
  const alertDescriptionLook = [
    looks.description,
    chosenLook.description,
    style,
  ]

  return <Text style={alertDescriptionLook}>{children}</Text>
}

const alertBorderWidth = 1
const alertTextFlex = 1
const alertLineHeight = 20

function describeLooks(design: Design) {
  const defaultColors = pickAlertColors('default', design)
  const destructiveColors = pickAlertColors('destructive', design)

  const looks = StyleSheet.create({
    plate: {
      alignSelf: 'stretch',
      gap: design.captionGap,
      paddingHorizontal: design.buttonPaddingHorizontal,
      paddingVertical: design.buttonPaddingSmall,
      borderWidth: alertBorderWidth,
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
      flexGrow: alertTextFlex,
      flexShrink: alertTextFlex,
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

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

function pickAlertLook(variant: AlertVariant, looks: Looks): AlertLook {
  switch (variant) {
    case 'default':
      return {
        plate: looks.defaultPlate,
        title: looks.defaultTitle,
        description: looks.defaultDescription,
      }

    case 'destructive':
      return {
        plate: looks.destructivePlate,
        title: looks.destructiveTitle,
        description: looks.destructiveDescription,
      }
  }
}

function readActionsLook(
  layout: AlertLayout,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isFloating = layout == 'floating'

  if (isFloating) {
    return [looks.actions, looks.floatingActions]
  }

  return looks.actions
}

// A View does not pass color down to its text.
const sharedAlertVariant = createContext<AlertVariant>('default')

prepareLooks(describeLooks)

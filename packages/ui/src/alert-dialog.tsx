import { createContext, type ReactNode, useContext } from 'react'
import {
  Modal,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { Entrance, type EntrancePreset } from './entrance'
import { useModalRoom } from './modal-room'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useWindowBackButton } from './use-back-button'
import { useControlledOpen } from './use-controlled-open'
import { WindowTop } from './window-top'

type AlertDialogContentSize = 'md' | 'sm'
type AlertDialogContentLayout = 'stacked' | 'horizontal'
type AlertDialogChoiceVariant =
  'primary' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
type AlertDialogChoiceSize = 'md' | 'sm' | 'lg'

interface AlertDialogOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
}

interface AlertDialogBodyProps {
  layout: AlertDialogContentLayout
  children: ReactNode
}

interface AlertDialogProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  entrance?: EntrancePreset
}

interface AlertDialogTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface AlertDialogPortalProps {
  children: ReactNode
}

interface AlertDialogOverlayProps {
  style?: StyleProp<ViewStyle>
}

interface AlertDialogContentProps {
  children: ReactNode
  size?: AlertDialogContentSize
  layout?: AlertDialogContentLayout
  style?: StyleProp<ViewStyle>
}

interface AlertDialogHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface AlertDialogFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface AlertDialogTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface AlertDialogDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface AlertDialogMediaProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface ChoiceLabelProps {
  children: ReactNode
  labelLook: StyleProp<TextStyle>
}

interface ClosingPressableProps {
  children: ReactNode
  onPress: (() => void) | undefined
  variant: AlertDialogChoiceVariant
  size: AlertDialogChoiceSize
  style: StyleProp<ViewStyle> | undefined
}

interface AlertDialogActionProps {
  children: ReactNode
  onPress?: () => void
  variant?: AlertDialogChoiceVariant
  size?: AlertDialogChoiceSize
  style?: StyleProp<ViewStyle>
}

interface AlertDialogCancelProps {
  children: ReactNode
  onPress?: () => void
  variant?: AlertDialogChoiceVariant
  size?: AlertDialogChoiceSize
  style?: StyleProp<ViewStyle>
}

function AlertDialogBody({
  layout,
  children,
}: AlertDialogBodyProps): ReactNode {
  const looks = useLooks(describeLooks)

  switch (layout) {
    case 'horizontal':
      return (
        <>
          <View style={looks.plate} />
          <View style={looks.side}>{children}</View>
        </>
      )

    case 'stacked':
      return children
  }
}

export function AlertDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  entrance,
}: AlertDialogProps) {
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const openFlags: AlertDialogOpen = {
    isOpen,
    changeOpen,
  }

  return (
    <Entrance preset={entrance}>
      <sharedAlertDialogOpen.Provider value={openFlags}>
        {children}
      </sharedAlertDialogOpen.Provider>
    </Entrance>
  )
}

export function AlertDialogTrigger({
  children,
  label,
  style,
}: AlertDialogTriggerProps) {
  const looks = useLooks(describeLooks)
  const openFlags = useAlertDialogOpen()

  function handleTriggerPress() {
    openFlags.changeOpen(true)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ expanded: openFlags.isOpen }}
      onPress={handleTriggerPress}
      style={[looks.trigger, style]}
    >
      {children}
    </Pressable>
  )
}

export function AlertDialogOverlay({ style }: AlertDialogOverlayProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.overlay, style]} />
}

export function AlertDialogContent({
  children,
  size = 'md',
  layout = 'stacked',
  style,
}: AlertDialogContentProps) {
  const looks = useLooks(describeLooks)
  const openFlags = useAlertDialogOpen()
  const room = useModalRoom()
  const goBack = useWindowBackButton(openFlags.isOpen, keepAsking)
  const widthLook = pickContentWidth(size, looks)
  const arrangement = pickContentArrangement(layout, looks)

  return (
    <AlertDialogPortal>
      <Modal
        animationType="fade"
        navigationBarTranslucent={room.coversBars}
        statusBarTranslucent={room.coversBars}
        transparent
        visible={openFlags.isOpen}
        onRequestClose={goBack}
      >
        <View style={looks.stage}>
          <AlertDialogOverlay />

          <View
            pointerEvents="box-none"
            style={[
              looks.center,
              {
                marginTop: room.top,
                marginBottom: room.bottom + room.keyboard,
              },
            ]}
          >
            <View
              accessibilityViewIsModal
              style={[looks.content, arrangement, widthLook, style]}
            >
              <WindowTop coversBars={room.coversBars}>
                <AlertDialogBody layout={layout}>{children}</AlertDialogBody>
              </WindowTop>
            </View>
          </View>
        </View>
      </Modal>
    </AlertDialogPortal>
  )
}

export function AlertDialogHeader({ children, style }: AlertDialogHeaderProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.header, style]}>{children}</View>
}

export function AlertDialogFooter({ children, style }: AlertDialogFooterProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.footer, style]}>{children}</View>
}

export function AlertDialogTitle({ children, style }: AlertDialogTitleProps) {
  const looks = useLooks(describeLooks)

  return (
    <Text accessibilityRole="header" style={[looks.title, style]}>
      {children}
    </Text>
  )
}

export function AlertDialogDescription({
  children,
  style,
}: AlertDialogDescriptionProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.description, style]}>{children}</Text>
}

export function AlertDialogMedia({ children, style }: AlertDialogMediaProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.media, style]}>{children}</View>
}

function ChoiceLabel({ children, labelLook }: ChoiceLabelProps) {
  const isStringLabel = typeof children == 'string'

  if (isStringLabel == false) {
    return children
  }

  return <Text style={labelLook}>{children}</Text>
}

function ClosingPressable({
  children,
  onPress,
  variant,
  size,
  style,
}: ClosingPressableProps) {
  const looks = useLooks(describeLooks)
  const openFlags = useAlertDialogOpen()
  const plate = pickChoicePlate(variant, looks)
  const tone = pickChoiceLabel(variant, looks)
  const height = pickChoiceHeight(size, looks)

  const labelLook = [looks.choiceLabel, tone]
  const extraLook = style ?? null
  const choiceLook = [looks.choice, height, plate, extraLook]

  function handleChoicePress() {
    const isPressGiven = onPress != null

    if (isPressGiven) {
      onPress()
    }

    openFlags.changeOpen(false)
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleChoicePress}
      style={choiceLook}
    >
      <ChoiceLabel labelLook={labelLook}>{children}</ChoiceLabel>
    </Pressable>
  )
}

export function AlertDialogAction({
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  style,
}: AlertDialogActionProps) {
  return (
    <ClosingPressable
      onPress={onPress}
      size={size}
      style={style}
      variant={variant}
    >
      {children}
    </ClosingPressable>
  )
}

export function AlertDialogCancel({
  children,
  onPress,
  variant = 'outline',
  size = 'md',
  style,
}: AlertDialogCancelProps) {
  return (
    <ClosingPressable
      onPress={onPress}
      size={size}
      style={style}
      variant={variant}
    >
      {children}
    </ClosingPressable>
  )
}

const HAIRLINE_BORDER_WIDTH = 1
const MEDIA_SIDE = 64
const smallContentMaxWidth = 320
const horizontalPlateWidth = 160
const sideFill = 1
const tightEdge = 0
const DESCRIPTION_LINE_HEIGHT = 21

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    stage: {
      flex: 1,
    },
    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.dialogGap,
    },
    overlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.scrim,
    },
    content: {
      width: '100%',
      gap: theme.dialogGap,
      padding: theme.dialogPadding,
      borderWidth: HAIRLINE_BORDER_WIDTH,
      borderColor: theme.border,
      borderRadius: theme.radiusExtraLarge,
      backgroundColor: theme.background,
      boxShadow: theme.dialogShadow,
    },
    contentDefault: {
      maxWidth: theme.dialogMaxWidth,
    },
    contentSmall: {
      maxWidth: smallContentMaxWidth,
    },
    contentHorizontal: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: tightEdge,
      padding: tightEdge,
      overflow: 'hidden',
    },
    plate: {
      width: horizontalPlateWidth,
      backgroundColor: theme.secondary,
    },
    side: {
      flex: sideFill,
      gap: theme.dialogGap,
      padding: theme.dialogPadding,
    },
    header: {
      flexDirection: 'column',
      gap: theme.captionGap,
    },
    footer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: theme.actionGap,
    },
    title: {
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    description: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: DESCRIPTION_LINE_HEIGHT,
    },
    media: {
      alignItems: 'center',
      alignSelf: 'center',
      justifyContent: 'center',
      width: MEDIA_SIDE,
      height: MEDIA_SIDE,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    trigger: {
      alignSelf: 'flex-start',
    },
    choice: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusMedium,
      paddingHorizontal: theme.buttonPaddingHorizontal,
    },
    choiceDefault: {
      backgroundColor: theme.primary,
    },
    choiceDestructive: {
      backgroundColor: theme.destructive,
    },
    choiceOutline: {
      backgroundColor: theme.transparent,
      borderWidth: HAIRLINE_BORDER_WIDTH,
      borderColor: theme.border,
    },
    choiceSecondary: {
      backgroundColor: theme.secondary,
    },
    choiceGhost: {
      backgroundColor: theme.transparent,
    },
    choiceLink: {
      backgroundColor: theme.transparent,
    },
    choiceLabel: {
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    labelDefault: {
      color: theme.primaryForeground,
    },
    labelDestructive: {
      color: theme.destructiveForeground,
    },
    labelOutline: {
      color: theme.foreground,
    },
    labelSecondary: {
      color: theme.secondaryForeground,
    },
    labelGhost: {
      color: theme.foreground,
    },
    labelLink: {
      color: theme.primaryInk,
    },
    sizeDefault: {
      height: theme.controlHeight,
    },
    sizeSmall: {
      height: theme.controlHeightSmall,
    },
    sizeLarge: {
      height: theme.controlHeightLarge,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickContentWidth(
  size: AlertDialogContentSize,
  looks: Looks,
): ViewStyle {
  switch (size) {
    case 'md':
      return looks.contentDefault

    case 'sm':
      return looks.contentSmall
  }
}

function pickContentArrangement(
  layout: AlertDialogContentLayout,
  looks: Looks,
): ViewStyle | null {
  switch (layout) {
    case 'horizontal':
      return looks.contentHorizontal

    case 'stacked':
      return null
  }
}

function pickChoicePlate(
  variant: AlertDialogChoiceVariant,
  looks: Looks,
): ViewStyle {
  switch (variant) {
    case 'primary':
      return looks.choiceDefault

    case 'destructive':
      return looks.choiceDestructive

    case 'outline':
      return looks.choiceOutline

    case 'secondary':
      return looks.choiceSecondary

    case 'ghost':
      return looks.choiceGhost

    case 'link':
      return looks.choiceLink
  }
}

function pickChoiceLabel(
  variant: AlertDialogChoiceVariant,
  looks: Looks,
): TextStyle {
  switch (variant) {
    case 'primary':
      return looks.labelDefault

    case 'destructive':
      return looks.labelDestructive

    case 'outline':
      return looks.labelOutline

    case 'secondary':
      return looks.labelSecondary

    case 'ghost':
      return looks.labelGhost

    case 'link':
      return looks.labelLink
  }
}

function pickChoiceHeight(
  size: AlertDialogChoiceSize,
  looks: Looks,
): ViewStyle {
  switch (size) {
    case 'md':
      return looks.sizeDefault

    case 'sm':
      return looks.sizeSmall

    case 'lg':
      return looks.sizeLarge
  }
}

function useAlertDialogOpen(): AlertDialogOpen {
  const openFlags = useContext(sharedAlertDialogOpen)

  const isMissingOpen = openFlags == null

  if (isMissingOpen) {
    throw new Error('Alert dialog parts must sit inside AlertDialog')
  }

  return openFlags
}

// The dialog waits for a button, so the back press closes only a list in it.
function keepAsking() {
  return
}

export function AlertDialogPortal({ children }: AlertDialogPortalProps) {
  return children
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedAlertDialogOpen = createContext<AlertDialogOpen | null>(null)

prepareLooks(describeLooks)

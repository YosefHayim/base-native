import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Modal,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

const HAIRLINE_BORDER_WIDTH = 1
const MEDIA_SIDE = 64
const smallContentMaxWidth = 320
const horizontalPlateWidth = 160
const sideFill = 1
const tightEdge = 0

type AlertDialogContentSize = 'default' | 'sm'
type AlertDialogContentLayout = 'stacked' | 'horizontal'
type AlertDialogChoiceVariant =
  | 'default'
  | 'destructive'
  | 'outline'
  | 'secondary'
  | 'ghost'
  | 'link'
type AlertDialogChoiceSize = 'default' | 'sm' | 'lg'

interface AlertDialogOpen {
  isOpen: boolean
  changeOpen: (nextOpen: boolean) => void
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedAlertDialogOpen = createContext<AlertDialogOpen | null>(null)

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
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.background,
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
    color: theme.primary,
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

function readOpenFlag(passedOpen: boolean | undefined, storedOpen: boolean) {
  const isControlled = passedOpen != null

  if (isControlled) {
    return passedOpen
  }

  return storedOpen
}

function pickContentWidth(size: AlertDialogContentSize): ViewStyle {
  switch (size) {
    case 'default':
      return looks.contentDefault

    case 'sm':
      return looks.contentSmall
  }
}

function pickContentArrangement(
  layout: AlertDialogContentLayout,
): ViewStyle | null {
  switch (layout) {
    case 'horizontal':
      return looks.contentHorizontal

    case 'stacked':
      return null
  }
}

interface AlertDialogBodyProps {
  layout: AlertDialogContentLayout
  children: ReactNode
}

function AlertDialogBody({
  layout,
  children,
}: AlertDialogBodyProps): ReactNode {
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

function pickChoicePlate(variant: AlertDialogChoiceVariant): ViewStyle {
  switch (variant) {
    case 'default':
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

function pickChoiceLabel(variant: AlertDialogChoiceVariant): TextStyle {
  switch (variant) {
    case 'default':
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

function pickChoiceHeight(size: AlertDialogChoiceSize): ViewStyle {
  switch (size) {
    case 'default':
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

// The dialog waits for a button, so the system back press does not close it.
function handleRequestClose() {
  return
}

interface AlertDialogProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  entrance?: EntrancePreset
}

export function AlertDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  entrance = 'rise',
}: AlertDialogProps) {
  const [storedOpen, setStoredOpen] = useState(defaultOpen)
  const isOpen = readOpenFlag(open, storedOpen)

  function changeOpen(nextOpen: boolean) {
    const isUncontrolled = open == null

    if (isUncontrolled) {
      setStoredOpen(nextOpen)
    }

    const isMissingChange = onOpenChange == null

    if (isMissingChange) {
      return
    }

    onOpenChange(nextOpen)
  }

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

interface AlertDialogTriggerProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function AlertDialogTrigger({
  children,
  style,
}: AlertDialogTriggerProps) {
  const openFlags = useAlertDialogOpen()

  function handleTriggerPress() {
    openFlags.changeOpen(true)
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: openFlags.isOpen }}
      onPress={handleTriggerPress}
      style={[looks.trigger, style]}
    >
      {children}
    </Pressable>
  )
}

interface AlertDialogPortalProps {
  children: ReactNode
}

export function AlertDialogPortal({ children }: AlertDialogPortalProps) {
  return children
}

interface AlertDialogOverlayProps {
  style?: StyleProp<ViewStyle>
}

export function AlertDialogOverlay({ style }: AlertDialogOverlayProps) {
  return <View style={[looks.overlay, style]} />
}

interface AlertDialogContentProps {
  children: ReactNode
  size?: AlertDialogContentSize
  layout?: AlertDialogContentLayout
  style?: StyleProp<ViewStyle>
}

export function AlertDialogContent({
  children,
  size = 'default',
  layout = 'stacked',
  style,
}: AlertDialogContentProps) {
  const openFlags = useAlertDialogOpen()
  const widthLook = pickContentWidth(size)
  const arrangement = pickContentArrangement(layout)

  return (
    <AlertDialogPortal>
      <Modal
        animationType="fade"
        transparent
        visible={openFlags.isOpen}
        onRequestClose={handleRequestClose}
      >
        <View style={looks.stage}>
          <AlertDialogOverlay />

          <View pointerEvents="box-none" style={looks.center}>
            <View
              accessibilityViewIsModal
              style={[looks.content, arrangement, widthLook, style]}
            >
              <AlertDialogBody layout={layout}>{children}</AlertDialogBody>
            </View>
          </View>
        </View>
      </Modal>
    </AlertDialogPortal>
  )
}

interface AlertDialogHeaderProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function AlertDialogHeader({ children, style }: AlertDialogHeaderProps) {
  return <View style={[looks.header, style]}>{children}</View>
}

interface AlertDialogFooterProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function AlertDialogFooter({ children, style }: AlertDialogFooterProps) {
  return <View style={[looks.footer, style]}>{children}</View>
}

interface AlertDialogTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function AlertDialogTitle({ children, style }: AlertDialogTitleProps) {
  return (
    <Text accessibilityRole="header" style={[looks.title, style]}>
      {children}
    </Text>
  )
}

interface AlertDialogDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function AlertDialogDescription({
  children,
  style,
}: AlertDialogDescriptionProps) {
  return <Text style={[looks.description, style]}>{children}</Text>
}

interface AlertDialogMediaProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function AlertDialogMedia({ children, style }: AlertDialogMediaProps) {
  return <View style={[looks.media, style]}>{children}</View>
}

interface ChoiceLabelProps {
  children: ReactNode
  labelLook: StyleProp<TextStyle>
}

function ChoiceLabel({ children, labelLook }: ChoiceLabelProps) {
  const isStringLabel = typeof children == 'string'

  if (isStringLabel == false) {
    return children
  }

  return <Text style={labelLook}>{children}</Text>
}

interface ClosingPressableProps {
  children: ReactNode
  onPress: (() => void) | undefined
  variant: AlertDialogChoiceVariant
  size: AlertDialogChoiceSize
  style: StyleProp<ViewStyle> | undefined
}

function ClosingPressable({
  children,
  onPress,
  variant,
  size,
  style,
}: ClosingPressableProps) {
  const openFlags = useAlertDialogOpen()
  const plate = pickChoicePlate(variant)
  const tone = pickChoiceLabel(variant)
  const height = pickChoiceHeight(size)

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

interface AlertDialogActionProps {
  children: ReactNode
  onPress?: () => void
  variant?: AlertDialogChoiceVariant
  size?: AlertDialogChoiceSize
  style?: StyleProp<ViewStyle>
}

export function AlertDialogAction({
  children,
  onPress,
  variant = 'default',
  size = 'default',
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

interface AlertDialogCancelProps {
  children: ReactNode
  onPress?: () => void
  variant?: AlertDialogChoiceVariant
  size?: AlertDialogChoiceSize
  style?: StyleProp<ViewStyle>
}

export function AlertDialogCancel({
  children,
  onPress,
  variant = 'outline',
  size = 'default',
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
